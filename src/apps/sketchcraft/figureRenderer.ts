/**
 * Sketchcraft Studio – Parametric Anatomical Figure & Study Renderer (Pure & Node-safe):
 * - Classic ~7.5-head proportions (head, neck, ribcage, waist, pelvis, tapered limb chains, hands & feet)
 * - Depth-sorted back/front limbs so every pose reads unmistakably human in Mannequin, Silhouette & Skeleton modes
 * - Upgraded Still-Life & Organic study specs for 3D tonal shading and drapery warmup
 */

export type Vec2 = [number, number];
export type StudyCategory = 'poses' | 'heads' | 'still' | 'organic';
export type StudyRenderMode = 'mannequin' | 'silhouette' | 'skeleton';

export type HeadStudySpec = {
  id: string;
  category: 'heads';
  title: string;
  hint: string;
  actionLine: string;
  /** Horizontal turn from -1 (left profile) through 0 (front) to +1 (right profile). */
  yaw: number;
  /** Vertical tilt from -0.6 (looking up) to +0.6 (looking down). */
  pitch: number;
  tiltDeg: number;
};

export type LimbChain = {
  shoulder: Vec2;
  elbow: Vec2;
  wrist: Vec2;
  hand: Vec2;
};

export type LegChain = {
  hip: Vec2;
  knee: Vec2;
  ankle: Vec2;
  toe: Vec2;
  heel?: Vec2;
};

export type TorsoPart = {
  x: number;
  y: number;
  rx: number;
  ry: number;
  tiltDeg: number;
};

export type HumanPoseSpec = {
  id: string;
  category: 'poses';
  title: string;
  hint: string;
  actionLine: string;
  head: TorsoPart;
  neckTop: Vec2;
  neckBase: Vec2;
  ribcage: TorsoPart;
  pelvis: TorsoPart;
  frontSide: 'left' | 'right';
  armL: LimbChain;
  armR: LimbChain;
  legL: LegChain;
  legR: LegChain;
};

export type StillOrOrganicStudy = {
  id: string;
  category: 'still' | 'organic';
  title: string;
  hint: string;
  actionLine: string;
  axes?: string;
};

function f(n: number): string {
  return Number(n.toFixed(1)).toString();
}

export function dist(a: Vec2, b: Vec2): number {
  return Math.hypot(b[0] - a[0], b[1] - a[1]);
}

function rotPoint(cx: number, cy: number, dx: number, dy: number, deg: number): Vec2 {
  const rad = (deg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  return [cx + dx * cos - dy * sin, cy + dx * sin + dy * cos];
}

/** Smooth tapered organic limb capsule between two joints with rounded semicircular caps. */
export function taperedLimbPath(a: Vec2, b: Vec2, rStart: number, rEnd: number): string {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy);
  if (len < 0.5) {
    const r = Math.max(rStart, rEnd);
    return `M ${f(a[0] - r)} ${f(a[1])} A ${f(r)} ${f(r)} 0 1 0 ${f(a[0] + r)} ${f(a[1])} A ${f(r)} ${f(r)} 0 1 0 ${f(a[0] - r)} ${f(a[1])} Z`;
  }
  const ux = dx / len;
  const uy = dy / len;
  const nx = -uy;
  const ny = ux;

  const a1: Vec2 = [a[0] + nx * rStart, a[1] + ny * rStart];
  const a2: Vec2 = [a[0] - nx * rStart, a[1] - ny * rStart];
  const b1: Vec2 = [b[0] + nx * rEnd, b[1] + ny * rEnd];
  const b2: Vec2 = [b[0] - nx * rEnd, b[1] - ny * rEnd];

  return [
    `M ${f(a1[0])} ${f(a1[1])}`,
    `L ${f(b1[0])} ${f(b1[1])}`,
    `A ${f(rEnd)} ${f(rEnd)} 0 0 0 ${f(b2[0])} ${f(b2[1])}`,
    `L ${f(a2[0])} ${f(a2[1])}`,
    `A ${f(rStart)} ${f(rStart)} 0 0 0 ${f(a1[0])} ${f(a1[1])}`,
    'Z',
  ].join(' ');
}

/** Smooth organic waist & oblique bridge connecting ribcage and pelvis without kinks. */
export function torsoWaistPath(rib: TorsoPart, pel: TorsoPart): string {
  const ribL = rotPoint(rib.x, rib.y, -rib.rx * 0.86, rib.ry * 0.35, rib.tiltDeg);
  const ribR = rotPoint(rib.x, rib.y, rib.rx * 0.86, rib.ry * 0.35, rib.tiltDeg);
  const pelL = rotPoint(pel.x, pel.y, -pel.rx * 0.88, -pel.ry * 0.28, pel.tiltDeg);
  const pelR = rotPoint(pel.x, pel.y, pel.rx * 0.88, -pel.ry * 0.28, pel.tiltDeg);
  const midL: Vec2 = [(ribL[0] + pelL[0]) / 2 + 2, (ribL[1] + pelL[1]) / 2];
  const midR: Vec2 = [(ribR[0] + pelR[0]) / 2 - 2, (ribR[1] + pelR[1]) / 2];

  return [
    `M ${f(ribL[0])} ${f(ribL[1])}`,
    `L ${f(ribR[0])} ${f(ribR[1])}`,
    `Q ${f(midR[0])} ${f(midR[1])} ${f(pelR[0])} ${f(pelR[1])}`,
    `L ${f(pelL[0])} ${f(pelL[1])}`,
    `Q ${f(midL[0])} ${f(midL[1])} ${f(ribL[0])} ${f(ribL[1])}`,
    'Z',
  ].join(' ');
}

/** Anatomical wedge foot silhouette anchored at ankle, heel & toe. */
export function footWedgePath(leg: LegChain): string {
  const ankle = leg.ankle;
  const toe = leg.toe;
  const dx = toe[0] - ankle[0];
  const dy = toe[1] - ankle[1];
  const dir = Math.abs(dx) < 2 ? 1 : Math.sign(dx);
  const heel: Vec2 = leg.heel ?? [ankle[0] - dir * 7, Math.max(ankle[1] + 5, toe[1])];
  const instep: Vec2 = [ankle[0] + dx * 0.42, ankle[1] + dy * 0.35 - 3];
  return [
    `M ${f(ankle[0] - dir * 4)} ${f(ankle[1] - 2)}`,
    `Q ${f(instep[0])} ${f(instep[1])} ${f(toe[0])} ${f(toe[1] - 3)}`,
    `Q ${f(toe[0] + dir * 2)} ${f(toe[1] + 3)} ${f(toe[0] - dir * 4)} ${f(toe[1] + 3)}`,
    `L ${f(heel[0])} ${f(heel[1] + 2)}`,
    `Q ${f(heel[0] - dir * 3)} ${f(heel[1] - 3)} ${f(ankle[0] - dir * 4)} ${f(ankle[1] - 2)}`,
    'Z',
  ].join(' ');
}

/** Checks that every joint, head, ribcage & pelvis stays inside the 320x340 frame with valid proportions. */
export function validatePoseGeometry(p: HumanPoseSpec): boolean {
  const pts: Vec2[] = [
    [p.head.x, p.head.y],
    p.neckTop,
    p.neckBase,
    [p.ribcage.x, p.ribcage.y],
    [p.pelvis.x, p.pelvis.y],
    p.armL.shoulder,
    p.armL.elbow,
    p.armL.wrist,
    p.armL.hand,
    p.armR.shoulder,
    p.armR.elbow,
    p.armR.wrist,
    p.armR.hand,
    p.legL.hip,
    p.legL.knee,
    p.legL.ankle,
    p.legL.toe,
    p.legR.hip,
    p.legR.knee,
    p.legR.ankle,
    p.legR.toe,
  ];
  if (pts.some(([x, y]) => x < 10 || x > 310 || y < 10 || y > 330)) return false;
  if (dist(p.armL.shoulder, p.armL.elbow) < 12 || dist(p.armR.shoulder, p.armR.elbow) < 12) return false;
  if (dist(p.legL.hip, p.legL.knee) < 18 || dist(p.legR.hip, p.legR.knee) < 18) return false;
  if (dist(p.legL.knee, p.legL.ankle) < 18 || dist(p.legR.knee, p.legR.ankle) < 18) return false;
  return true;
}

export const HUMAN_POSES: HumanPoseSpec[] = [
  {
    id: 'p1',
    category: 'poses',
    title: 'Sprung & Streckung',
    hint: 'Lange C-Kurve von der erhobenen Hand bis zum abstoßenden Fuß.',
    actionLine: 'M 206 24 Q 134 118 158 202 Q 178 262 214 308',
    head: { x: 164, y: 58, rx: 12.5, ry: 16, tiltDeg: -14 },
    neckTop: [162, 72],
    neckBase: [158, 86],
    ribcage: { x: 155, y: 114, rx: 19, ry: 26, tiltDeg: -14 },
    pelvis: { x: 156, y: 166, rx: 17.5, ry: 15.5, tiltDeg: 10 },
    frontSide: 'right',
    armL: { shoulder: [137, 94], elbow: [108, 118], wrist: [94, 150], hand: [88, 164] },
    armR: { shoulder: [173, 98], elbow: [192, 64], wrist: [204, 34], hand: [208, 22] },
    legL: { hip: [142, 174], knee: [118, 218], ankle: [132, 268], toe: [146, 276], heel: [125, 273] },
    legR: { hip: [170, 170], knee: [192, 232], ankle: [208, 294], toe: [224, 308], heel: [202, 300] },
  },
  {
    id: 'p2',
    category: 'poses',
    title: 'Contrapposto Stand',
    hint: 'Schulter- und Hüftachse neigen sich deutlich gegeneinander.',
    actionLine: 'M 156 36 Q 172 115 154 176 Q 146 245 148 308',
    head: { x: 156, y: 52, rx: 12.5, ry: 16, tiltDeg: -4 },
    neckTop: [156, 66],
    neckBase: [157, 82],
    ribcage: { x: 160, y: 112, rx: 20, ry: 27, tiltDeg: 7 },
    pelvis: { x: 155, y: 168, rx: 18.5, ry: 16, tiltDeg: -10 },
    frontSide: 'right',
    armL: { shoulder: [138, 92], elbow: [126, 134], wrist: [134, 166], hand: [142, 178] },
    armR: { shoulder: [181, 98], elbow: [190, 140], wrist: [186, 180], hand: [185, 195] },
    legL: { hip: [140, 174], knee: [144, 240], ankle: [148, 298], toe: [132, 310], heel: [154, 308] },
    legR: { hip: [171, 170], knee: [186, 234], ankle: [182, 296], toe: [198, 308], heel: [176, 306] },
  },
  {
    id: 'p3',
    category: 'poses',
    title: 'Sprint & Dynamik',
    hint: 'Tiefe Vorlage: Kopf und Oberkörper führen weit vor dem Abstoßfuß.',
    actionLine: 'M 218 68 Q 170 144 134 210 L 82 304',
    head: { x: 210, y: 74, rx: 12.5, ry: 15.5, tiltDeg: 22 },
    neckTop: [204, 88],
    neckBase: [192, 98],
    ribcage: { x: 176, y: 122, rx: 19.5, ry: 26, tiltDeg: 28 },
    pelvis: { x: 146, y: 168, rx: 18, ry: 15.5, tiltDeg: 18 },
    frontSide: 'right',
    armL: { shoulder: [164, 102], elbow: [134, 126], wrist: [108, 114], hand: [96, 108] },
    armR: { shoulder: [192, 112], elbow: [220, 142], wrist: [248, 126], hand: [260, 118] },
    legL: { hip: [134, 174], knee: [112, 238], ankle: [84, 296], toe: [72, 308], heel: [88, 304] },
    legR: { hip: [160, 172], knee: [208, 214], ankle: [194, 274], toe: [212, 282], heel: [188, 278] },
  },
  {
    id: 'p4',
    category: 'poses',
    title: 'Denker · Sitzende Skizze',
    hint: 'Runder Rücken und klares Negativ-Dreieck zwischen Brust und Oberschenkel.',
    actionLine: 'M 192 68 Q 124 114 138 192 Q 178 242 216 306',
    head: { x: 186, y: 80, rx: 12.5, ry: 15.5, tiltDeg: 24 },
    neckTop: [178, 94],
    neckBase: [164, 102],
    ribcage: { x: 146, y: 130, rx: 20, ry: 25, tiltDeg: 32 },
    pelvis: { x: 132, y: 188, rx: 19, ry: 16, tiltDeg: 8 },
    frontSide: 'right',
    armL: { shoulder: [134, 116], elbow: [126, 162], wrist: [148, 176], hand: [160, 176] },
    armR: { shoulder: [162, 122], elbow: [188, 168], wrist: [194, 110], hand: [192, 94] },
    legL: { hip: [124, 194], knee: [184, 198], ankle: [172, 286], toe: [192, 298], heel: [164, 296] },
    legR: { hip: [146, 192], knee: [208, 194], ankle: [212, 296], toe: [232, 308], heel: [204, 306] },
  },
  {
    id: 'p5',
    category: 'poses',
    title: 'Ausfallschritt (Lunge)',
    hint: 'Vorderes Knie stabil über dem Knöchel, hinteres Bein lang durchgestreckt.',
    actionLine: 'M 152 46 Q 162 125 148 184 L 74 306',
    head: { x: 162, y: 60, rx: 12.5, ry: 16, tiltDeg: 10 },
    neckTop: [160, 74],
    neckBase: [157, 88],
    ribcage: { x: 154, y: 118, rx: 20, ry: 26, tiltDeg: 12 },
    pelvis: { x: 146, y: 174, rx: 18.5, ry: 16, tiltDeg: 6 },
    frontSide: 'right',
    armL: { shoulder: [136, 100], elbow: [104, 116], wrist: [74, 108], hand: [60, 104] },
    armR: { shoulder: [172, 102], elbow: [206, 110], wrist: [238, 104], hand: [252, 102] },
    legL: { hip: [134, 180], knee: [106, 240], ankle: [74, 296], toe: [56, 308], heel: [80, 306] },
    legR: { hip: [162, 178], knee: [222, 212], ankle: [224, 294], toe: [246, 308], heel: [216, 306] },
  },
  {
    id: 'p6',
    category: 'poses',
    title: 'Tänzerin (Arabesque)',
    hint: 'Eine lange schwebende Linie von den Fingerspitzen bis zur Fußspitze.',
    actionLine: 'M 262 86 Q 176 116 124 148 L 54 144',
    head: { x: 192, y: 80, rx: 12, ry: 15, tiltDeg: 18 },
    neckTop: [184, 92],
    neckBase: [172, 100],
    ribcage: { x: 152, y: 116, rx: 18, ry: 25, tiltDeg: 52 },
    pelvis: { x: 116, y: 144, rx: 17, ry: 15, tiltDeg: 44 },
    frontSide: 'right',
    armL: { shoulder: [162, 102], elbow: [208, 94], wrist: [250, 86], hand: [264, 82] },
    armR: { shoulder: [152, 118], elbow: [116, 98], wrist: [82, 86], hand: [68, 82] },
    legL: { hip: [116, 154], knee: [122, 228], ankle: [126, 298], toe: [144, 308], heel: [118, 308] },
    legR: { hip: [104, 144], knee: [68, 142], ankle: [32, 138], toe: [16, 134], heel: [30, 144] },
  },
  {
    id: 'p7',
    category: 'poses',
    title: 'Bücken & Greifen',
    hint: 'Schwerpunkt wandert nach hinten über die Fersen, während die Arme nach unten ziehen.',
    actionLine: 'M 104 168 Q 140 108 194 128 Q 222 182 222 252',
    head: { x: 204, y: 116, rx: 12.5, ry: 15, tiltDeg: 48 },
    neckTop: [194, 124],
    neckBase: [182, 126],
    ribcage: { x: 154, y: 132, rx: 19, ry: 25, tiltDeg: 64 },
    pelvis: { x: 108, y: 158, rx: 18, ry: 16, tiltDeg: 35 },
    frontSide: 'right',
    armL: { shoulder: [166, 124], elbow: [182, 182], wrist: [192, 232], hand: [194, 248] },
    armR: { shoulder: [162, 138], elbow: [194, 192], wrist: [214, 242], hand: [220, 258] },
    legL: { hip: [102, 168], knee: [128, 232], ankle: [112, 298], toe: [130, 308], heel: [104, 308] },
    legR: { hip: [116, 166], knee: [152, 228], ankle: [142, 298], toe: [162, 308], heel: [136, 308] },
  },
  {
    id: 'p8',
    category: 'poses',
    title: 'Heroischer Stand',
    hint: 'Breiter Stand, aufgerichteter Brustkorb und klare Symmetrie in der Hüfte.',
    actionLine: 'M 160 36 L 160 176 M 160 176 L 116 308 M 160 176 L 204 308',
    head: { x: 160, y: 52, rx: 12.5, ry: 16, tiltDeg: 0 },
    neckTop: [160, 68],
    neckBase: [160, 82],
    ribcage: { x: 160, y: 114, rx: 22, ry: 28, tiltDeg: 0 },
    pelvis: { x: 160, y: 170, rx: 18.5, ry: 15.5, tiltDeg: 0 },
    frontSide: 'right',
    armL: { shoulder: [136, 94], elbow: [110, 128], wrist: [138, 158], hand: [148, 164] },
    armR: { shoulder: [184, 94], elbow: [210, 128], wrist: [182, 158], hand: [172, 164] },
    legL: { hip: [146, 178], knee: [132, 240], ankle: [118, 298], toe: [100, 308], heel: [124, 308] },
    legR: { hip: [174, 178], knee: [188, 240], ankle: [202, 298], toe: [220, 308], heel: [196, 308] },
  },
];

export const STILL_AND_ORGANIC_STUDIES: StillOrOrganicStudy[] = [
  {
    id: 's1',
    category: 'still',
    title: 'Kugel, Zylinder & Kubus',
    hint: 'Vergleiche die Höhe von Würfel, Zylinder und Kugel sowie die ruhigen Schlagschatten am Boden.',
    actionLine: 'M 44 270 L 284 270 M 148 88 L 148 272',
  },
  {
    id: 's2',
    category: 'still',
    title: 'Karaffe & Schale',
    hint: 'Konstruiere beide Gefäße symmetrisch um je eine senkrechte Mittelachse mit sauberen Ellipsen.',
    actionLine: 'M 122 46 L 122 292 M 228 182 L 228 292',
  },
  {
    id: 'o1',
    category: 'organic',
    title: 'Botanisches Blatt & Zweig',
    hint: 'Zeichne zuerst den geschwungenen Mittelnerv und hänge die asymmetrischen Blattränder daran auf.',
    actionLine: 'M 72 290 Q 158 182 246 68',
  },
  {
    id: 'o2',
    category: 'organic',
    title: 'Faltenwurf & Schwung',
    hint: 'Falten strahlen immer fächerförmig von den beiden oberen Aufhängepunkten nach unten ab.',
    actionLine: 'M 98 56 L 78 290 M 160 56 L 160 292 M 222 56 L 244 290',
  },
];

export const HEAD_STUDIES: HeadStudySpec[] = [
  {
    id: 'h1',
    category: 'heads',
    title: 'Kopf: Frontal (0°)',
    hint: 'Loomis-Kugel + Kieferebene: Augenbrauenlinie liegt genau auf der Äquator-Achse der Seitenebene.',
    actionLine: 'M 160 56 L 160 264 M 96 142 L 224 142',
    yaw: 0,
    pitch: 0,
    tiltDeg: 0,
  },
  {
    id: 'h2',
    category: 'heads',
    title: 'Kopf: 3/4 Rechts',
    hint: 'Die Mittelachse krümmt sich entlang der Kugeloberfläche nach rechts; das seitliche Oval rückt näher zum Ohr.',
    actionLine: 'M 184 56 Q 214 148 182 252 M 100 144 Q 168 150 226 140',
    yaw: 0.48,
    pitch: 0,
    tiltDeg: -4,
  },
  {
    id: 'h3',
    category: 'heads',
    title: 'Kopf: 3/4 Links',
    hint: 'Spiegele den Rhythmus von Jochbein zu Kinn und platziere das Ohr auf der hinteren Hälfte des Seitenovals.',
    actionLine: 'M 136 56 Q 106 148 138 252 M 94 140 Q 152 150 220 144',
    yaw: -0.48,
    pitch: 0,
    tiltDeg: 4,
  },
  {
    id: 'h4',
    category: 'heads',
    title: 'Kopf: Profil Rechts',
    hint: 'Im reinen Profil bilden Stirn, Nase, Lippen und Kinn eine klare Kontur vor der Schädelkugel.',
    actionLine: 'M 218 68 L 226 154 L 208 242 M 98 140 L 228 140',
    yaw: 0.92,
    pitch: 0,
    tiltDeg: 0,
  },
  {
    id: 'h5',
    category: 'heads',
    title: 'Kopf: Aufsicht (Blick nach unten)',
    hint: 'Die Augenbrauen- und Ohrenachsen wölben sich nach unten; mehr Schädeldach und kürzeres Kinn werden sichtbar.',
    actionLine: 'M 180 58 Q 204 156 176 244 M 102 156 Q 168 184 222 156',
    yaw: 0.34,
    pitch: 0.36,
    tiltDeg: -3,
  },
  {
    id: 'h6',
    category: 'heads',
    title: 'Kopf: Untersicht (Blick nach oben)',
    hint: 'Die Querachsen wölben sich nach oben; die Kiefer-Unterseite und Nasenbasis treten deutlich hervor.',
    actionLine: 'M 142 62 Q 118 142 144 238 M 98 124 Q 154 96 218 124',
    yaw: -0.34,
    pitch: -0.36,
    tiltDeg: 5,
  },
];

/** Converts a light-source angle (deg) into directional linear & radial gradient coordinates. */
export function lightGradCoords(angleDeg: number): {
  x1: string;
  y1: string;
  x2: string;
  y2: string;
  cx: string;
  cy: string;
} {
  const rad = (angleDeg * Math.PI) / 180;
  const dx = Math.cos(rad);
  const dy = Math.sin(rad);
  const pct = (v: number) => `${Math.round(Math.max(0, Math.min(100, v)))}%`;
  return {
    x1: pct(50 - 50 * dx),
    y1: pct(50 - 50 * dy),
    x2: pct(50 + 50 * dx),
    y2: pct(50 + 50 * dy),
    cx: pct(50 - 24 * dx),
    cy: pct(50 - 24 * dy),
  };
}
