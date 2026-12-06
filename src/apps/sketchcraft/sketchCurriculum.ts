// Pure, Node-safe 5-stage drawing curriculum (20 progressive lessons)
// Normalized logical canvas coordinates: 800 x 500.

export type SketchStepKind = 'line' | 'ellipse' | 'perspective' | 'symmetry' | 'pressure';

export type SketchStep = {
  id: string;
  kind: SketchStepKind;
  prompt: string;
  tip: string;
  passThreshold: number;
  start?: { x: number; y: number };
  end?: { x: number; y: number };
  center?: { x: number; y: number };
  rx?: number;
  ry?: number;
  angleRad?: number;
  vanishingPoints?: Array<{ x: number; y: number }>;
  horizonY?: number;
  axisX?: number;
  referencePoints?: Array<{ x: number; y: number }>;
  extraGuideLines?: Array<{ x1: number; y1: number; x2: number; y2: number }>;
};

export type SketchLesson = {
  id: string;
  stage: number;
  title: string;
  focus: string;
  summary: string;
  steps: SketchStep[];
};

export const SKETCH_STAGES = [
  { id: 1, title: '1. Linien-Kontrolle & Motorik', subtitle: 'Ghosted Lines, parallele Striche, Kurven & Stifdruck' },
  { id: 2, title: '2. Ellipsen & Grundformen', subtitle: 'Kreise, verkürzte Ellipsen, Trichter & Kugel-Konturen' },
  { id: 3, title: '3. 1-, 2- & 3-Punkt-Perspektive', subtitle: 'Horizont, Fluchtpunkte & Kisten sicher im Raum konstruieren' },
  { id: 4, title: '4. Licht, Schatten & Schraffur', subtitle: 'Schraffur-Rhythmus, Tonwerte, Kugelschatten & Zylinder' },
  { id: 5, title: '5. Kopf- & Körper-Proportionen', subtitle: 'Loomis-Kopf, Gesichts-Symmetrie, Line of Action & 8-Kopf-Figur' },
] as const;

export const SKETCH_LESSONS: SketchLesson[] = [
  // ---- STAGE 1 ----
  {
    id: 'sc-1-ghost-lines',
    stage: 1,
    title: 'Ghosted Lines: Punkt-zu-Punkt',
    focus: 'Schnelle, gerade Linien aus dem Arm',
    summary: 'Führe die Bewegung zuerst 2× in der Luft aus und ziehe dann zügig durch — nicht aus dem Handgelenk malen.',
    steps: [
      { id: 's1', kind: 'line', start: { x: 140, y: 150 }, end: { x: 660, y: 150 }, passThreshold: 70, prompt: 'Ziehe eine waagrechte Linie von Punkt A nach Punkt B', tip: 'Schau beim Ziehen nicht auf die Stiftspitze, sondern direkt auf den Zielpunkt rechts.' },
      { id: 's2', kind: 'line', start: { x: 140, y: 340 }, end: { x: 660, y: 340 }, passThreshold: 70, prompt: 'Noch einmal zügig waagrecht im unteren Feld', tip: 'Gleichmäßiges Tempo verhindert Dellen in der Mitte.' },
      { id: 's3', kind: 'line', start: { x: 170, y: 390 }, end: { x: 630, y: 110 }, passThreshold: 68, prompt: 'Steigende Diagonale von links unten nach rechts oben', tip: 'Drehe bei Bedarf das Handgelenk etwas ein und ziehe aus dem Ellbogen.' },
      { id: 's4', kind: 'line', start: { x: 400, y: 80 }, end: { x: 400, y: 420 }, passThreshold: 68, prompt: 'Senkrechte Mittelachse sauber von oben nach unten', tip: 'Ziehe die Linie zu dir heran – so bleibt der Winkel stabil.' },
    ],
  },
  {
    id: 'sc-1-parallels',
    stage: 1,
    title: 'Parallele Linien & Rahmen',
    focus: 'Gleichbleibende Abstände und Winkel',
    summary: 'Baue das räumliche Auge auf, indem du eine neue Kante exakt parallel zur Vorlage setzt.',
    steps: [
      { id: 's1', kind: 'line', start: { x: 150, y: 140 }, end: { x: 650, y: 140 }, passThreshold: 70, prompt: 'Erste obere Parallellinie', tip: 'Halte den Abstand zum vorgezeichneten Rahmen konstant.', extraGuideLines: [{ x1: 150, y1: 100, x2: 650, y2: 100 }] },
      { id: 's2', kind: 'line', start: { x: 150, y: 210 }, end: { x: 650, y: 210 }, passThreshold: 70, prompt: 'Zweite Parallellinie darunter', tip: 'Nutze denselben Arm-Schwung wie bei Schritt 1.', extraGuideLines: [{ x1: 150, y1: 140, x2: 650, y2: 140 }] },
      { id: 's3', kind: 'line', start: { x: 220, y: 120 }, end: { x: 560, y: 360 }, passThreshold: 68, prompt: 'Schräge Parallele neben der Führungs-Diagonale', tip: 'Beobachte den Abstand am Anfang und Ende.', extraGuideLines: [{ x1: 260, y1: 90, x2: 600, y2: 330 }] },
      { id: 's4', kind: 'line', start: { x: 580, y: 100 }, end: { x: 580, y: 400 }, passThreshold: 68, prompt: 'Senkrechte Begrenzung rechts', tip: 'Mit der ersten Vertikalen links parallel halten.', extraGuideLines: [{ x1: 220, y1: 100, x2: 220, y2: 400 }] },
    ],
  },
  {
    id: 'sc-1-curves',
    stage: 1,
    title: 'Dynamische C- & S-Kurven',
    focus: 'Schwungvolle Bögen präzise spiegeln',
    summary: 'Lebendige Zeichnungen bestehen aus gespannten C- und S-Kurven statt starrer Geraden.',
    steps: [
      {
        id: 's1',
        kind: 'symmetry',
        axisX: 400,
        passThreshold: 66,
        prompt: 'Spiegle die links gezeichnete C-Kurve sauber auf der rechten Seite',
        tip: 'Merke dir die weiteste Ausbuchtung oben/unten und schwinge in einem Zug.',
        referencePoints: [
          { x: 380, y: 90 },
          { x: 260, y: 165 },
          { x: 245, y: 255 },
          { x: 280, y: 345 },
          { x: 385, y: 410 },
        ],
      },
      {
        id: 's2',
        kind: 'symmetry',
        axisX: 400,
        passThreshold: 66,
        prompt: 'Spiegle die geschwungene S-Kurve (Vasen-Silhouette)',
        tip: 'Erst nach außen schwingen, dann weich zur Mitte zurück.',
        referencePoints: [
          { x: 340, y: 95 },
          { x: 290, y: 180 },
          { x: 350, y: 255 },
          { x: 270, y: 345 },
          { x: 355, y: 415 },
        ],
      },
      {
        id: 's3',
        kind: 'symmetry',
        axisX: 400,
        passThreshold: 66,
        prompt: 'Breiter Bogen für Gewölbe & Schultern',
        tip: 'Nicht stückeln – den ganzen Bogen aus einem Hub zeichnen.',
        referencePoints: [
          { x: 400, y: 120 },
          { x: 290, y: 150 },
          { x: 210, y: 230 },
          { x: 185, y: 350 },
        ],
      },
    ],
  },
  {
    id: 'sc-1-pressure',
    stage: 1,
    title: 'Stiftdruck & Line-Weight (Konturstärke)',
    focus: 'Leicht ansetzen → betonen → auslaufen lassen',
    summary: 'Profis verleihen ihren Skizzen sofort Tiefe durch wechselnde Linienbreite. Mit der Maus erzeugt Tempo-Wechsel den Effekt.',
    steps: [
      { id: 's1', kind: 'pressure', start: { x: 150, y: 250 }, end: { x: 650, y: 250 }, passThreshold: 66, prompt: 'Ziehe waagrecht: leicht starten, in der Mitte drücken, leicht enden', tip: 'Beim Stift sanft aufsetzen; mit der Maus mittig leicht abbremsen.' },
      { id: 's2', kind: 'pressure', start: { x: 170, y: 360 }, end: { x: 630, y: 140 }, passThreshold: 66, prompt: 'Schräge Linie mit spürbarem Druck-Verlauf', tip: 'Halte die Grundlinie trotzdem möglichst gerade.' },
      { id: 's3', kind: 'pressure', start: { x: 400, y: 90 }, end: { x: 400, y: 410 }, passThreshold: 66, prompt: 'Senkrechter Kalligrafie-Strich', tip: 'Ideal für Haarsträhnen, Faltenwürfe und Schattenkanten.' },
    ],
  },

  // ---- STAGE 2 ----
  {
    id: 'sc-2-circles',
    stage: 2,
    title: 'Freihand-Kreise aus dem Arm',
    focus: 'Gleichmäßige Radien ohne Ecken',
    summary: 'Kreise 2× locker durch die Luft vor („Ghosting“) und schließe den Kreis in einem ruhigen Zug.',
    steps: [
      { id: 's1', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 140, ry: 140, passThreshold: 68, prompt: 'Zeichne den großen Hauptkreis in der Bildmitte', tip: 'Ruhig 1–2× durchgehend kreisen, bis er rund sitzt.' },
      { id: 's2', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 85, ry: 85, passThreshold: 68, prompt: 'Kleinerer konzentrischer Kreis in der Mitte', tip: 'Halte denselben Mittelpunkt wie vorhin.' },
      { id: 's3', kind: 'ellipse', center: { x: 240, y: 250 }, rx: 75, ry: 75, passThreshold: 68, prompt: 'Präzisions-Kreis im linken Feld', tip: 'Vermeide flache Stellen rechts und links.' },
    ],
  },
  {
    id: 'sc-2-ellipses-plane',
    stage: 2,
    title: 'Ellipsen in Perspektive & Neigung',
    focus: 'Große & kleine Halbachse sauber treffen',
    summary: 'Ein gekippter Kreis im Raum wird zur Ellipse — die Basis für Tassen, Räder, Säulen und Augen.',
    steps: [
      { id: 's1', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 190, ry: 75, passThreshold: 66, prompt: 'Flache waagrechte Ellipse (wie ein Tellerrand)', tip: 'Beide spitzen Seiten links/rechts weich abrunden — keine spitzen Fisch-Ecken!' },
      { id: 's2', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 75, ry: 175, passThreshold: 66, prompt: 'Aufrechte Ellipse (wie ein perspektivisches Rad)', tip: 'Ober- und Unterseite rund wölben.' },
      { id: 's3', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 165, ry: 70, angleRad: -0.45, passThreshold: 65, prompt: 'Schräg geneigte Ellipse', tip: 'Die lange Achse liegt diagonal – bleib entspannt im Tempo.' },
    ],
  },
  {
    id: 'sc-2-funnel',
    stage: 2,
    title: 'Ellipsen-Trichter (Öffnungswinkel)',
    focus: 'Je weiter weg vom Horizont, desto runder die Ellipse',
    summary: 'Der Klassiker der Zeichenschule: Auf einer Achse öffnen sich Ellipsen nach außen hin immer stärker.',
    steps: [
      { id: 's1', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 140, ry: 32, passThreshold: 65, prompt: 'Enge Ellipse direkt in der Trichtermitte', tip: 'Sehr flache Öffnung.', extraGuideLines: [{ x1: 120, y1: 250, x2: 680, y2: 250 }] },
      { id: 's2', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 165, ry: 68, passThreshold: 65, prompt: 'Mittlere geöffnete Ellipse darüber', tip: 'Weiter rund werden lassen.' },
      { id: 's3', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 195, ry: 118, passThreshold: 65, prompt: 'Weit geöffnete äußere Ellipse', tip: 'Nähert sich langsam der Kreisform.' },
    ],
  },
  {
    id: 'sc-2-sphere-contours',
    stage: 2,
    title: 'Kugel-Konturlinien (3D-Volumen)',
    focus: 'Aus einem 2D-Kreis eine räumliche Kugel machen',
    summary: 'Äquator- und Meridian-Ellipsen geben einem flachen Kreis sofort Volumen und Ausrichtung.',
    steps: [
      { id: 's1', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 145, ry: 145, passThreshold: 68, prompt: 'Zeichne zuerst den äußeren Kugel-Kreis', tip: 'Gleichmäßige äußere Kontur.' },
      { id: 's2', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 145, ry: 48, passThreshold: 65, prompt: 'Lege nun den waagrechten Äquator um die Kugel', tip: 'Berührt genau den linken und rechten Rand!' },
      { id: 's3', kind: 'ellipse', center: { x: 400, y: 250 }, rx: 52, ry: 145, passThreshold: 65, prompt: 'Lege den senkrechten Meridian durch die Pole', tip: 'Verläuft bogenförmig bis zum oberen und unteren Rand.' },
    ],
  },

  // ---- STAGE 3 ----
  {
    id: 'sc-3-horizon',
    stage: 3,
    title: 'Horizont & 1-Punkt-Fluchtstrahlen',
    focus: 'Alle Tiefenlinien treffen denselben Punkt',
    summary: 'In der 1-Punkt-Perspektive laufen alle Kanten, die vom Betrachter wegführen, exakt zum zentralen Fluchtpunkt.',
    steps: [
      { id: 's1', kind: 'perspective', start: { x: 140, y: 95 }, end: { x: 400, y: 250 }, horizonY: 250, vanishingPoints: [{ x: 400, y: 250 }], passThreshold: 70, prompt: 'Ziehe von links oben direkt auf den roten Fluchtpunkt zu', tip: 'Die Blickrichtung fixiert den Mittelpunkt.' },
      { id: 's2', kind: 'perspective', start: { x: 660, y: 110 }, end: { x: 400, y: 250 }, horizonY: 250, vanishingPoints: [{ x: 400, y: 250 }], passThreshold: 70, prompt: 'Fluchtstrahl von rechts oben zum Fluchtpunkt', tip: 'Bleib in einer einzigen geraden Linie.' },
      { id: 's3', kind: 'perspective', start: { x: 150, y: 420 }, end: { x: 400, y: 250 }, horizonY: 250, vanishingPoints: [{ x: 400, y: 250 }], passThreshold: 70, prompt: 'Fluchtstrahl von links unten hinauf zum Horizont', tip: 'Auch unterhalb des Horizonts gilt derselbe Fluchtpunkt.' },
      { id: 's4', kind: 'perspective', start: { x: 650, y: 410 }, end: { x: 400, y: 250 }, horizonY: 250, vanishingPoints: [{ x: 400, y: 250 }], passThreshold: 70, prompt: 'Fluchtstrahl von rechts unten zum Fluchtpunkt', tip: 'So entsteht der klassische Tunnel-/Straßenblick.' },
    ],
  },
  {
    id: 'sc-3-1pt-box',
    stage: 3,
    title: '1-Punkt-Würfel im Raum',
    focus: 'Vorderfläche + 4 saubere Tiefenkanten zum VP',
    summary: 'Zeichne die vier nach hinten fluchtenden Kanten einer Box so, dass sie exakt auf den Fluchtpunkt zielen.',
    steps: [
      {
        id: 's1',
        kind: 'perspective',
        start: { x: 180, y: 270 },
        end: { x: 310, y: 215 },
        horizonY: 165,
        vanishingPoints: [{ x: 470, y: 165 }],
        passThreshold: 70,
        prompt: 'Ziehe die linke obere Tiefenkante der Box Richtung Fluchtpunkt',
        tip: 'Du brauchst nicht bis zum Fluchtpunkt durchzuziehen – die Richtung zählt!',
        extraGuideLines: [
          { x1: 180, y1: 270, x2: 330, y2: 270 },
          { x1: 330, y1: 270, x2: 330, y2: 400 },
          { x1: 330, y1: 400, x2: 180, y2: 400 },
          { x1: 180, y1: 400, x2: 180, y2: 270 },
        ],
      },
      {
        id: 's2',
        kind: 'perspective',
        start: { x: 330, y: 270 },
        end: { x: 405, y: 215 },
        horizonY: 165,
        vanishingPoints: [{ x: 470, y: 165 }],
        passThreshold: 70,
        prompt: 'Rechte obere Tiefenkante ebenfalls zum Fluchtpunkt peilen',
        tip: 'Die grüne Verlängerungs-Prüfung zeigt dir nach dem Absetzen, ob du den VP triffst!',
        extraGuideLines: [
          { x1: 180, y1: 270, x2: 330, y2: 270 },
          { x1: 330, y1: 270, x2: 330, y2: 400 },
        ],
      },
      {
        id: 's3',
        kind: 'perspective',
        start: { x: 330, y: 400 },
        end: { x: 405, y: 280 },
        horizonY: 165,
        vanishingPoints: [{ x: 470, y: 165 }],
        passThreshold: 70,
        prompt: 'Rechte untere Tiefenkante Richtung Fluchtpunkt',
        tip: 'Achte darauf, wie stark sich die hintere Fläche verkürzt.',
      },
      {
        id: 's4',
        kind: 'line',
        start: { x: 310, y: 215 },
        end: { x: 405, y: 215 },
        horizonY: 165,
        passThreshold: 68,
        prompt: 'Schließe hinten waagrecht die Oberkante des Würfels',
        tip: 'Bei 1-Punkt-Perspektive bleiben horizontale Hinterkanten parallel zum Horizont.',
      },
    ],
  },
  {
    id: 'sc-3-2pt-box',
    stage: 3,
    title: '2-Punkt-Kiste (Übereck-Perspektive)',
    focus: 'Linke Seite fluchtet nach links, rechte Seite nach rechts',
    summary: 'Bei Objekten über Eck gibt es keine waagrechten Kanten mehr – nur vertikale Kanten + zwei Fluchtpunkte.',
    steps: [
      { id: 's1', kind: 'line', start: { x: 400, y: 180 }, end: { x: 400, y: 360 }, horizonY: 140, vanishingPoints: [{ x: 90, y: 140 }, { x: 710, y: 140 }], passThreshold: 70, prompt: 'Ziehe die vordere senkrechte Würfelkante', tip: 'Vertikalen bleiben streng senkrecht.' },
      { id: 's2', kind: 'perspective', start: { x: 400, y: 180 }, end: { x: 240, y: 160 }, horizonY: 140, vanishingPoints: [{ x: 90, y: 140 }, { x: 710, y: 140 }], passThreshold: 70, prompt: 'Linke Oberkante hoch zum linken Fluchtpunkt', tip: 'Ziele mit dem Auge auf VP1 ganz links.' },
      { id: 's3', kind: 'perspective', start: { x: 400, y: 360 }, end: { x: 240, y: 255 }, horizonY: 140, vanishingPoints: [{ x: 90, y: 140 }, { x: 710, y: 140 }], passThreshold: 70, prompt: 'Linke Unterkante ebenfalls zum linken Fluchtpunkt', tip: 'Konvergiert spürbar nach links oben.' },
      { id: 's4', kind: 'perspective', start: { x: 400, y: 180 }, end: { x: 560, y: 160 }, horizonY: 140, vanishingPoints: [{ x: 90, y: 140 }, { x: 710, y: 140 }], passThreshold: 70, prompt: 'Rechte Oberkante zum rechten Fluchtpunkt (VP2)', tip: 'Sauber in einem Zug nach rechts oben.' },
    ],
  },
  {
    id: 'sc-3-3pt-tower',
    stage: 3,
    title: '3-Punkt-Perspektive (Hochhaus-Blick)',
    focus: 'Auch die Vertikalen neigen sich zum 3. Fluchtpunkt',
    summary: 'Für dramatische Vogel- oder Froschperspektive stürzen selbst senkrechte Hauswände auf einen 3. Punkt zu.',
    steps: [
      { id: 's1', kind: 'perspective', start: { x: 270, y: 380 }, end: { x: 350, y: 165 }, horizonY: 360, vanishingPoints: [{ x: 110, y: 360 }, { x: 690, y: 360 }, { x: 400, y: 35 }], passThreshold: 70, prompt: 'Linke Hochhaus-Kante nach oben zum 3. Fluchtpunkt (VP3)', tip: 'Der 3. Fluchtpunkt sitzt mittig ganz oben!' },
      { id: 's2', kind: 'perspective', start: { x: 530, y: 380 }, end: { x: 450, y: 165 }, horizonY: 360, vanishingPoints: [{ x: 110, y: 360 }, { x: 690, y: 360 }, { x: 400, y: 35 }], passThreshold: 70, prompt: 'Rechte Hochhaus-Kante symmetrisch nach oben zum VP3', tip: 'Verjüngt das Gebäude dramatisch nach oben.' },
      { id: 's3', kind: 'perspective', start: { x: 398, y: 405 }, end: { x: 270, y: 380 }, horizonY: 360, vanishingPoints: [{ x: 110, y: 360 }, { x: 690, y: 360 }, { x: 400, y: 35 }], passThreshold: 68, prompt: 'Sockel-Kante links Richtung linkem Horizontpunkt', tip: 'Flache Bodenkante nach VP1.' },
    ],
  },

  // ---- STAGE 4 ----
  {
    id: 'sc-4-hatching',
    stage: 4,
    title: 'Parallelschraffur gleichmäßig setzen',
    focus: 'Konstanter Winkel für ruhige Schattenflächen',
    summary: 'Saubere Schraffur wirkt edler als verschmiertes Verreiben. Halte jeden Strich im exakt selben 45°-Winkel.',
    steps: [
      { id: 's1', kind: 'line', start: { x: 220, y: 320 }, end: { x: 340, y: 180 }, passThreshold: 68, prompt: 'Erster 45°-Schraffurstrich', tip: 'Locker aus dem Handgelenk oder Arm.' },
      { id: 's2', kind: 'line', start: { x: 280, y: 320 }, end: { x: 400, y: 180 }, passThreshold: 68, prompt: 'Zweiter paralleler Schraffurstrich daneben', tip: 'Gleicher Winkel, gleicher Abstand.' },
      { id: 's3', kind: 'line', start: { x: 340, y: 320 }, end: { x: 460, y: 180 }, passThreshold: 68, prompt: 'Dritter Schraffurstrich', tip: 'Nicht zu hektisch werden.' },
      { id: 's4', kind: 'line', start: { x: 400, y: 320 }, end: { x: 520, y: 180 }, passThreshold: 68, prompt: 'Vierter Schraffurstrich', tip: 'So baust du ruhige Schattenflächen auf.' },
    ],
  },
  {
    id: 'sc-4-crosshatch',
    stage: 4,
    title: 'Kreuzschraffur für tiefere Schatten',
    focus: 'Zweite Strichlage im 60–90° Kreuzungswinkel',
    summary: 'Um einen Tonwert zu verdunkeln, lege eine zweite Schraffur-Lage diagonal über die erste – niemals zu spitzwinklig!',
    steps: [
      { id: 's1', kind: 'line', start: { x: 230, y: 190 }, end: { x: 370, y: 310 }, passThreshold: 68, prompt: 'Gegen-Schraffur von links oben nach rechts unten (Strich 1)', tip: 'Kreuzt die erste Lage sauber etwa rechtwinklig.', extraGuideLines: [{ x1: 220, y1: 310, x2: 340, y2: 190 }, { x1: 280, y1: 310, x2: 400, y2: 190 }, { x1: 340, y1: 310, x2: 460, y2: 190 }] },
      { id: 's2', kind: 'line', start: { x: 300, y: 190 }, end: { x: 440, y: 310 }, passThreshold: 68, prompt: 'Zweiter Kreuzstrich parallel dazu', tip: 'Gleichmäßigen Abstand halten.', extraGuideLines: [{ x1: 220, y1: 310, x2: 340, y2: 190 }, { x1: 280, y1: 310, x2: 400, y2: 190 }, { x1: 340, y1: 310, x2: 460, y2: 190 }] },
      { id: 's3', kind: 'line', start: { x: 370, y: 190 }, end: { x: 510, y: 310 }, passThreshold: 68, prompt: 'Dritter Kreuzstrich', tip: 'Erzeugt sofort dunklere Kernschatten-Tiefe.' },
    ],
  },
  {
    id: 'sc-4-sphere-shade',
    stage: 4,
    title: 'Licht, Terminator & Schlagschatten',
    focus: 'Die Licht-Schatten-Grenze bestimmt die Plastizität',
    summary: 'Der „Terminator“ teilt jedes runde Objekt in Lichtseite und Schattenseite — darunter liegt der elliptische Schlagschatten.',
    steps: [
      { id: 's1', kind: 'ellipse', center: { x: 360, y: 220 }, rx: 120, ry: 120, passThreshold: 68, prompt: 'Zeichne zuerst den Kreis der Kugel', tip: 'Saubere Grundform.' },
      { id: 's2', kind: 'ellipse', center: { x: 360, y: 220 }, rx: 46, ry: 120, angleRad: 0.42, passThreshold: 64, prompt: 'Lege die gebogene Schatten-Grenze (Terminator) über die Kugel', tip: 'Licht kommt von links oben – der Bogen wölbt sich dem Licht entgegen.' },
      { id: 's3', kind: 'ellipse', center: { x: 465, y: 340 }, rx: 125, ry: 34, passThreshold: 65, prompt: 'Zeichne den flachen Schlagschatten am Boden nach rechts', tip: 'Fließt unter der Kugel nach rechts weg.' },
    ],
  },
  {
    id: 'sc-4-cylinder',
    stage: 4,
    title: 'Zylinder-Konstruktion & Mantellinien',
    focus: 'Grundlage für Arme, Beine, Flaschen & Bäume',
    summary: 'Jede organische Röhre ist perspektivisch ein Zylinder aus Deck-Ellipse, Boden-Ellipse und zwei Tangenten.',
    steps: [
      { id: 's1', kind: 'ellipse', center: { x: 400, y: 130 }, rx: 110, ry: 36, passThreshold: 66, prompt: 'Obere Deck-Ellipse des Zylinders', tip: 'Schmaler, weil näher am Horizont.' },
      { id: 's2', kind: 'line', start: { x: 290, y: 130 }, end: { x: 290, y: 350 }, passThreshold: 68, prompt: 'Linke senkrechte Mantellinie hinunter', tip: 'Setzt sauber außen an der Ellipse an.' },
      { id: 's3', kind: 'ellipse', center: { x: 400, y: 350 }, rx: 110, ry: 48, passThreshold: 65, prompt: 'Untere Boden-Ellipse (etwas runder geöffnet)', tip: 'Weiter vom Horizont entfernt = runder!', extraGuideLines: [{ x1: 510, y1: 130, x2: 510, y2: 350 }] },
    ],
  },

  // ---- STAGE 5 ----
  {
    id: 'sc-5-loomis-ball',
    stage: 5,
    title: 'Loomis-Kopf: Grundkugel & Augenbrauen-Linie',
    focus: 'Der Kopf ist eine Kugel mit abgeschnittenen Seiten',
    summary: 'Nach Andrew Loomis startest du jeden menschlichen Kopf mit einer Schädelkugel, Seiten-Ellipse und Mittellinie.',
    steps: [
      { id: 's1', kind: 'ellipse', center: { x: 400, y: 215 }, rx: 125, ry: 125, passThreshold: 68, prompt: 'Zeichne die Grundkugel des Schädels', tip: 'Locker rund schwingen.' },
      { id: 's2', kind: 'ellipse', center: { x: 340, y: 215 }, rx: 52, ry: 95, passThreshold: 64, prompt: 'Setze die abgeflachte Schläfen-Ellipse seitlich an', tip: 'Hier sitzen Ohr und Kiefergelenk.' },
      { id: 's3', kind: 'line', start: { x: 465, y: 95 }, end: { x: 430, y: 405 }, passThreshold: 66, prompt: 'Ziehe die vordere Gesichts-Mittellinie bis zum Kinn', tip: 'Bestimmt Blickrichtung und Neigung.' },
    ],
  },
  {
    id: 'sc-5-face-sym',
    stage: 5,
    title: 'Gesichts-Symmetrie spiegeln',
    focus: 'Kieferlinie, Augenbraue & Wangenknochen spiegelgleich',
    summary: 'Stimmige Porträts entstehen, wenn rechte und linke Gesichtshälfte harmonisch um die Mittelachse sitzen.',
    steps: [
      {
        id: 's1',
        kind: 'symmetry',
        axisX: 400,
        passThreshold: 66,
        prompt: 'Spiegle die markante Wangen- und Kieferlinie nach rechts',
        tip: 'Knick am Kieferknochen auf derselben Höhe setzen wie links.',
        referencePoints: [
          { x: 270, y: 155 },
          { x: 275, y: 245 },
          { x: 305, y: 335 },
          { x: 400, y: 400 },
        ],
      },
      {
        id: 's2',
        kind: 'symmetry',
        axisX: 400,
        passThreshold: 66,
        prompt: 'Spiegle den Schwung der Augenbraue auf die rechte Seite',
        tip: 'Gleiche Höhe über der Achse beachten.',
        referencePoints: [
          { x: 365, y: 190 },
          { x: 320, y: 175 },
          { x: 280, y: 188 },
        ],
      },
      {
        id: 's3',
        kind: 'symmetry',
        axisX: 400,
        passThreshold: 66,
        prompt: 'Spiegle die Schulter- & Hals-Kontur rechts',
        tip: 'Trägt den Kopf stabil auf dem Torso.',
        referencePoints: [
          { x: 350, y: 390 },
          { x: 330, y: 430 },
          { x: 235, y: 455 },
        ],
      },
    ],
  },
  {
    id: 'sc-5-action-line',
    stage: 5,
    title: 'Line of Action (Bewegungslinie)',
    focus: 'Energie & Fluss einer ganzen Pose in einem Strich',
    summary: 'Bevor du Muskeln zeichnest, fängt eine einzige lange Schwunglinie die komplette Dynamik der Figur ein.',
    steps: [
      {
        id: 's1',
        kind: 'symmetry',
        axisX: 400,
        passThreshold: 64,
        prompt: 'Ziehe die gespannte Sprung-Schwunglinie durch den Oberkörper nach rechts',
        tip: 'Denke an einen gespannten Bogen.',
        referencePoints: [
          { x: 310, y: 90 },
          { x: 265, y: 185 },
          { x: 295, y: 295 },
          { x: 360, y: 410 },
        ],
      },
      {
        id: 's2',
        kind: 'line',
        start: { x: 270, y: 170 },
        end: { x: 530, y: 195 },
        passThreshold: 68,
        prompt: 'Schulterachse als dynamischen Gegen-Schwung',
        tip: 'Leichte Neigung bringt sofort Leben in die Pose.',
      },
      {
        id: 's3',
        kind: 'line',
        start: { x: 300, y: 300 },
        end: { x: 500, y: 275 },
        passThreshold: 68,
        prompt: 'Hüftachse gekippt gegen die Schulterachse (Contrapposto)',
        tip: 'Schultern und Hüfte neigen sich bei natürlichen Stehposen gegeneinander!',
      },
    ],
  },
  {
    id: 'sc-5-figure-prop',
    stage: 5,
    title: '8-Kopf-Proportionen & Brustkorb',
    focus: 'Die klassische Körper-Bauplan-Struktur',
    summary: 'Mit Oval für Brustkorb, Hüftblock und sauberer Mittelachse baust du jede Figur stimmig auf.',
    steps: [
      { id: 's1', kind: 'line', start: { x: 400, y: 55 }, end: { x: 400, y: 445 }, passThreshold: 68, prompt: 'Lotrechte Schwerpunkts-Achse vom Scheitel zum Standfuß', tip: 'Hält die stehende Figur im Gleichgewicht.' },
      { id: 's2', kind: 'ellipse', center: { x: 400, y: 185 }, rx: 78, ry: 92, passThreshold: 65, prompt: 'Oval für den Brustkorb (Ribcage)', tip: 'Etwas schmaler als hoch, sitzt mittig auf der Achse.' },
      { id: 's3', kind: 'ellipse', center: { x: 400, y: 310 }, rx: 68, ry: 48, passThreshold: 65, prompt: 'Becken-Oval knapp unterhalb der Taille', tip: 'Der Zwischenraum zwischen Brustkorb und Becken ist die bewegliche Taille.' },
    ],
  },
];
