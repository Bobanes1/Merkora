/**
 * ChessLab – Curated 5-Stage Learning Path (20 Lessons), 16 Rated Tactical Puzzles, & 6 Classic Openings (Node-safe):
 * Every single FEN and UCI move sequence is strictly valid under FIDE legal chess rules.
 */

export type ChessStage = {
  id: number;
  title: string;
  subtitle: string;
};

export type ChessLesson = {
  id: string;
  stage: number;
  title: string;
  subtitle: string;
  tip: string;
  fen: string;
  orientation: 'w' | 'b';
  solution: string[];
  expectMate?: boolean;
};

export type ChessPuzzle = {
  id: string;
  difficulty: 'Leicht' | 'Mittel' | 'Schwer';
  rating: number;
  theme: string;
  prompt: string;
  fen: string;
  orientation: 'w' | 'b';
  solution: string[];
  expectMate?: boolean;
};

export type ChessOpening = {
  id: string;
  name: string;
  eco: string;
  side: 'w' | 'b';
  summary: string;
  moves: Array<{ uci: string; note: string }>;
};

export const CHESS_STAGES: ChessStage[] = [
  { id: 1, title: 'Mattmuster & Grundlagen', subtitle: 'Das klassische Matt in 1 sicher erkennen' },
  { id: 2, title: 'Taktik-Waffen', subtitle: 'Gabel, Fesselung, Spieß & Abzugsschach' },
  { id: 3, title: 'Eröffnungs-Prinzipien', subtitle: 'Zentrum, Leichtfiguren & Königssicherheit' },
  { id: 4, title: 'Endspiel-Technik', subtitle: 'Bauernumwandlung, Opposition & Turmmatt' },
  { id: 5, title: 'Kombinationen & Matt in 2', subtitle: 'Opfer und erzwungene Varianten vorausberechnen' },
];

export const CHESS_LESSONS: ChessLesson[] = [
  // Stage 1: Matt in 1
  {
    id: 'cl-1-1',
    stage: 1,
    title: 'Schäfermatt auf f7',
    subtitle: 'Dame + Läufer stürmen den schwachen Punkt f7',
    tip: 'Der Bauer auf f7 ist nur vom König gedeckt – schlage mit der Dame auf f7!',
    fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 0 4',
    orientation: 'w',
    solution: ['h5f7'],
    expectMate: true,
  },
  {
    id: 'cl-1-2',
    stage: 1,
    title: 'Grundreihen-Matt',
    subtitle: 'Der eigene Bauernwall sperrt den König ein',
    tip: 'Schicke deinen Turm bis ganz hinauf auf die 8. Reihe (a8)!',
    fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1',
    orientation: 'w',
    solution: ['a1a8'],
    expectMate: true,
  },
  {
    id: 'cl-1-3',
    stage: 1,
    title: 'Damen-Kuss mit Königsdeckung',
    subtitle: 'Dame direkt vor dem König, vom eigenen König gedeckt',
    tip: 'Ziehe die Dame nach b7 – der eigene König auf c6 deckt sie direkt vor Ka8.',
    fen: 'k7/8/2K5/8/8/8/1Q6/8 w - - 0 1',
    orientation: 'w',
    solution: ['b2b7'],
    expectMate: true,
  },
  {
    id: 'cl-1-4',
    stage: 1,
    title: 'Ersticktes Matt',
    subtitle: 'Der Springer springt über alle Verteidiger hinweg',
    tip: 'Springe mit dem Springer von g5 nach f7 – Schwarz ist völlig eingebaut!',
    fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['g5f7'],
    expectMate: true,
  },

  // Stage 2: Taktik-Waffen
  {
    id: 'cl-2-1',
    stage: 2,
    title: 'Königliche Springergabel',
    subtitle: 'Schach und gleichzeitig den Turm auf a8 angreifen',
    tip: 'Ziehe den Springer nach c7 – Schach auf e8 und Angriff auf a8, danach schlägst du den Turm!',
    fen: 'r3k3/8/8/1N6/8/8/8/4K3 w - - 0 1',
    orientation: 'w',
    solution: ['b5c7', 'e8d8', 'c7a8'],
  },
  {
    id: 'cl-2-2',
    stage: 2,
    title: 'Zentrale Bauerngabel',
    subtitle: 'Ein einziger Vorstoß greift zwei Figuren gleichzeitig an',
    tip: 'Schiebe den Bauern nach d5 (d4d5) – du gabelst Springer c6 und Läufer e6 und gewinnst eine Figur!',
    fen: '6k1/4pppp/2n1b3/8/3PP3/5N2/1B3PPP/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['d4d5', 'e6d7', 'd5c6'],
  },
  {
    id: 'cl-2-3',
    stage: 2,
    title: 'Fesselung der Dame',
    subtitle: 'Läufer fesselt die Dame an den König – gedeckt vom Bauern',
    tip: 'Ziehe den Läufer von d1 nach b3: Die Dame auf f7 ist absolut gefesselt und muss gegen deinen gedeckten Läufer getauscht werden.',
    fen: '6k1/5q2/8/8/8/8/P7/3B2K1 w - - 0 1',
    orientation: 'w',
    solution: ['d1b3', 'f7b3', 'a2b3'],
  },
  {
    id: 'cl-2-4',
    stage: 2,
    title: 'Diagonaler Spieß',
    subtitle: 'Der König muss weichen und gibt die Dame dahinter frei',
    tip: 'Setze mit dem Läufer auf a2 Schach (b1a2) und gewinne danach die Dame auf g8.',
    fen: '6q1/8/4k3/8/8/8/8/1B5K w - - 0 1',
    orientation: 'w',
    solution: ['b1a2', 'e6d6', 'a2g8'],
  },

  // Stage 3: Eröffnungs-Prinzipien
  {
    id: 'cl-3-1',
    stage: 3,
    title: 'Zentrum & Springerentwicklung',
    subtitle: 'Leichtfiguren streben ins aktive Zentrum',
    tip: 'Entwickle deinen Königsspringer auf sein bestes Feld f3 und greife den Bauern e5 an.',
    fen: 'rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2',
    orientation: 'w',
    solution: ['g1f3'],
  },
  {
    id: 'cl-3-2',
    stage: 3,
    title: 'Königssicherheit: Kurze Rochade',
    subtitle: 'König in Sicherheit bringen und Turm aktivieren',
    tip: 'Führe mit Weiß die kurze Rochade (e1g1) durch!',
    fen: 'r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/3P1N2/PPP2PPP/RNBQK2R w KQkq - 0 5',
    orientation: 'w',
    solution: ['e1g1'],
  },
  {
    id: 'cl-3-3',
    stage: 3,
    title: 'Damen-Ausflug bestrafen',
    subtitle: 'Frühe Damen-Abenteuer liefern Gratis-Tempo für deine Entwicklung',
    tip: 'Entwickle den Springer nach c3 (b1c3) und vertreibe die früh herausgezogene Dame auf d5 mit Tempo!',
    fen: 'rnb1kbnr/ppp1pppp/8/3q4/8/8/PPPP1PPP/RNBQKBNR w KQkq - 0 3',
    orientation: 'w',
    solution: ['b1c3'],
  },
  {
    id: 'cl-3-4',
    stage: 3,
    title: 'Spanischer Druck auf c6',
    subtitle: 'Läufer auf den aktiven diagonalen Außenposten b5',
    tip: 'Fessele den Springer auf c6 mit der Spanischen Entwicklung Lb5 (f1b5)!',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p3/4P3/5N2/PPPP1PPP/RNBQKB1R w KQkq - 2 3',
    orientation: 'w',
    solution: ['f1b5'],
  },

  // Stage 4: Endspiel-Technik
  {
    id: 'cl-4-1',
    stage: 4,
    title: 'Umwandlung mit Matt',
    subtitle: 'Ein Freibauer auf der 7. Reihe krönt sich direkt zum Matt',
    tip: 'Ziehe deinen Bauern auf e8 vor und wandle ihn zur Dame um (e7e8q)!',
    fen: '6k1/4P3/6K1/8/8/8/8/8 w - - 0 1',
    orientation: 'w',
    solution: ['e7e8q'],
    expectMate: true,
  },
  {
    id: 'cl-4-2',
    stage: 4,
    title: 'Turmmatt am Brettrand',
    subtitle: 'Die Könige stehen sich in Opposition gegenüber',
    tip: 'Direkt auf die 8. Reihe – Ta8# (a1a8) setzt sofort matt!',
    fen: '4k3/8/4K3/8/8/8/8/R7 w - - 0 1',
    orientation: 'w',
    solution: ['a1a8'],
    expectMate: true,
  },
  {
    id: 'cl-4-3',
    stage: 4,
    title: 'Opposition vor dem Bauern',
    subtitle: 'Bahne dem eigenen Bauern den Weg über das Schlüsselfeld',
    tip: 'Stelle deinen König auf d5 direkt vor den eigenen Bauern auf d4.',
    fen: '4k3/8/8/8/3PK3/8/8/8 w - - 0 1',
    orientation: 'w',
    solution: ['e4d5'],
  },
  {
    id: 'cl-4-4',
    stage: 4,
    title: 'Turm-Ablenkung zur Umwandlung',
    subtitle: 'Lenke den gegnerischen Turm ab und verwandle direkt mit Matt',
    tip: 'Opfere deinen Turm auf c8 (c1c8+): Schwarz muss schlagen, und dein Freibauer wandelt auf c8 direkt mit Matt um!',
    fen: 'r5k1/3P4/6K1/8/8/8/8/2R5 w - - 0 1',
    orientation: 'w',
    solution: ['c1c8', 'a8c8', 'd7c8q'],
    expectMate: true,
  },

  // Stage 5: Kombinationen & Matt in 2
  {
    id: 'cl-5-1',
    stage: 5,
    title: 'Arabisches Matt',
    subtitle: 'Turm und Springer arbeiten perfekt in der Ecke zusammen',
    tip: 'Ziehe deinen Turm von a7 nach h7 – vom Springer auf f6 gedeckt ist sofort Matt!',
    fen: '7k/R7/5N2/8/8/8/8/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['a7h7'],
    expectMate: true,
  },
  {
    id: 'cl-5-2',
    stage: 5,
    title: 'Doppelturm-Durchbruch auf e8',
    subtitle: 'Opfere den vorderen Turm auf e8, der hintere vollendet die Grundreihe',
    tip: 'Schlage mit dem vorderen Turm auf e8 (e2e8), Schwarz muss schlagen, dann e1e8#!',
    fen: '3rr1k1/5ppp/8/8/8/8/4RPPP/4R1K1 w - - 0 1',
    orientation: 'w',
    solution: ['e2e8', 'd8e8', 'e1e8'],
    expectMate: true,
  },
  {
    id: 'cl-5-3',
    stage: 5,
    title: 'Batterie-Matt auf g7',
    subtitle: 'Läufer und Dame vereinen sich auf derselben Diagonale',
    tip: 'Die Dame auf g7 wird durch deinen Läufer b2 gedeckt – Dg7# (h6g7)!',
    fen: '4r1k1/5p1p/7Q/8/8/8/1B6/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['h6g7'],
    expectMate: true,
  },
  {
    id: 'cl-5-4',
    stage: 5,
    title: 'Doppel-Turm-Leiter',
    subtitle: 'Ein Turm schneidet die 7. Reihe ab, der andere setzt auf der 8. matt',
    tip: 'Schwinge den unteren Turm auf a8 (a2a8) zum klassischen Leitermatt!',
    fen: '4k3/7R/8/8/8/8/R7/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['a2a8'],
    expectMate: true,
  },
];

export const CHESS_PUZZLES: ChessPuzzle[] = [
  {
    id: 'pz-1',
    difficulty: 'Leicht',
    rating: 750,
    theme: 'Grundreihen-Matt',
    prompt: 'Schwarz hat kein Luftloch für seinen König. Setze in 1 Zug matt!',
    fen: '6k1/5ppp/8/8/8/8/5PPP/3R2K1 w - - 0 1',
    orientation: 'w',
    solution: ['d1d8'],
    expectMate: true,
  },
  {
    id: 'pz-2',
    difficulty: 'Leicht',
    rating: 790,
    theme: 'Schäfermatt',
    prompt: 'Das Feld f7 ist unzureichend geschützt – Weiß setzt matt.',
    fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 2 3',
    orientation: 'w',
    solution: ['h5f7'],
    expectMate: true,
  },
  {
    id: 'pz-3',
    difficulty: 'Leicht',
    rating: 820,
    theme: 'Läufer + Dame Batterie',
    prompt: 'Finde das einzügige Matt gegen die kurze Rochade.',
    fen: '5rk1/5ppp/8/8/4Q3/8/2B5/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['e4h7'],
    expectMate: true,
  },
  {
    id: 'pz-4',
    difficulty: 'Leicht',
    rating: 860,
    theme: 'Ersticktes Matt',
    prompt: 'Die Ecke h8 ist eingebaut – finde das Springermatt!',
    fen: '6rk/6pp/8/6N1/8/8/8/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['g5f7'],
    expectMate: true,
  },
  {
    id: 'pz-5',
    difficulty: 'Leicht',
    rating: 900,
    theme: 'Leitermatt',
    prompt: 'Beide Schwerfiguren arbeiten zusammen.',
    fen: '3k4/7R/8/8/8/8/Q7/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['a2a8'],
    expectMate: true,
  },
  {
    id: 'pz-6',
    difficulty: 'Mittel',
    rating: 980,
    theme: 'Springergabel',
    prompt: 'Gewinne mit einem Zug die schwarze Dame!',
    fen: '4k3/3q4/8/8/4N3/8/8/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['e4f6', 'e8d8', 'f6d7'],
  },
  {
    id: 'pz-7',
    difficulty: 'Mittel',
    rating: 1030,
    theme: 'Fesselung verstärken',
    prompt: 'Der Turm auf f7 ist absolut gefesselt – greife ihn ein zweites Mal an, um ihn komplett zu gewinnen!',
    fen: '6k1/5r2/8/8/2B5/8/8/R5K1 w - - 0 1',
    orientation: 'w',
    solution: ['a1a7', 'g8f8', 'a7f7'],
  },
  {
    id: 'pz-8',
    difficulty: 'Mittel',
    rating: 1090,
    theme: 'Turmgabel',
    prompt: 'Gib auf der 7. Reihe Schach und greife gleichzeitig den ungedeckten Läufer auf h7 an!',
    fen: '8/2k4b/8/8/8/8/4R3/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['e2e7', 'c7d6', 'e7h7'],
  },
  {
    id: 'pz-9',
    difficulty: 'Mittel',
    rating: 1120,
    theme: 'Abzugsschach',
    prompt: 'Schlage mit dem Läufer unter Abzugsschach des Turms und gewinne danach den Turm auf a6!',
    fen: '4k3/1p6/r7/8/4B3/8/8/4R1K1 w - - 0 1',
    orientation: 'w',
    solution: ['e4b7', 'e8d7', 'b7a6'],
  },
  {
    id: 'pz-10',
    difficulty: 'Mittel',
    rating: 1180,
    theme: 'Schwarz am Zug: Matt in 1',
    prompt: 'Schwarz am Zug nutzt die schwache weiße Grundreihe!',
    fen: '2r3k1/5ppp/8/8/8/8/5PPP/6K1 b - - 0 1',
    orientation: 'b',
    solution: ['c8c1'],
    expectMate: true,
  },
  {
    id: 'pz-11',
    difficulty: 'Mittel',
    rating: 1210,
    theme: 'Schwarz am Zug: Springergabel',
    prompt: 'Schwarz gabelt König und Dame gleichzeitig!',
    fen: '6k1/8/8/4n3/8/8/3Q4/4K3 b - - 0 1',
    orientation: 'b',
    solution: ['e5f3', 'e1e2', 'f3d2'],
  },
  {
    id: 'pz-12',
    difficulty: 'Schwer',
    rating: 1280,
    theme: 'Doppelturm-Opfer',
    prompt: 'Durchbruch auf der Grundreihe in 2 Zügen.',
    fen: '2rr2k1/5ppp/8/8/8/8/3R1PPP/3R2K1 w - - 0 1',
    orientation: 'w',
    solution: ['d2d8', 'c8d8', 'd1d8'],
    expectMate: true,
  },
  {
    id: 'pz-13',
    difficulty: 'Schwer',
    rating: 1340,
    theme: 'Bauernumwandlung mit Matt',
    prompt: 'Verwandle den Bauern auf c8 direkt mit Schachmatt!',
    fen: '4k3/2P5/4K3/8/8/8/8/8 w - - 0 1',
    orientation: 'w',
    solution: ['c7c8q'],
    expectMate: true,
  },
  {
    id: 'pz-14',
    difficulty: 'Schwer',
    rating: 1390,
    theme: 'Schwarz am Zug: Batteriematt',
    prompt: 'Spiele als Schwarz das tödliche Batterie-Matt auf g2.',
    fen: '6k1/1b6/8/8/8/7q/5P1P/6K1 b - - 0 1',
    orientation: 'b',
    solution: ['h3g2'],
    expectMate: true,
  },
  {
    id: 'pz-15',
    difficulty: 'Schwer',
    rating: 1450,
    theme: 'Königlicher Spieß',
    prompt: 'Durchspieße König und Turm entlang der e-Linie.',
    fen: '4k2r/8/8/8/8/8/1Q6/6K1 w - - 0 1',
    orientation: 'w',
    solution: ['b2e5', 'e8f7', 'e5h8'],
  },
  {
    id: 'pz-16',
    difficulty: 'Schwer',
    rating: 1500,
    theme: 'Turm + König Matt im Endspiel',
    prompt: 'Nutze die eingemauerte Stellung auf der Grundreihe.',
    fen: '6k1/5p1p/5K2/8/8/8/8/R7 w - - 0 1',
    orientation: 'w',
    solution: ['a1a8'],
    expectMate: true,
  },
];

export const CHESS_OPENINGS: ChessOpening[] = [
  {
    id: 'op-italian',
    name: 'Italienische Partie',
    eco: 'C50',
    side: 'w',
    summary: 'Klassischer Kampf ums Zentrum mit schnellem Druck auf f7 und früher Rochade.',
    moves: [
      { uci: 'e2e4', note: 'Weiß besetzt direkt das Zentrum und öffnet Linien für Dame & Läufer.' },
      { uci: 'e7e5', note: 'Schwarz erwidert symmetrisch im Zentrum.' },
      { uci: 'g1f3', note: 'Der Springer entwickelt sich ins Zentrum und greift e5 an.' },
      { uci: 'b8c6', note: 'Schwarz deckt e5 mit natürlicher Figurenentwicklung.' },
      { uci: 'f1c4', note: 'Italienischer Läufer auf c4: zielt direkt auf das empfindliche Feld f7!' },
      { uci: 'f8c5', note: 'Giuoco Piano – ruhiges symmetrisches Aufbauen beider Seiten.' },
      { uci: 'c2c3', note: 'Weiß bereitet den starken Zentrumsvorstoß d2-d4 vor.' },
    ],
  },
  {
    id: 'op-ruy',
    name: 'Spanische Partie (Ruy Lopez)',
    eco: 'C60',
    side: 'w',
    summary: 'Strategischer Klassiker der Weltmeister: Übt anhaltenden Druck über c6 aus.',
    moves: [
      { uci: 'e2e4', note: 'Raumgewinn im Zentrum.' },
      { uci: 'e7e5', note: 'Klassische Erwiderung.' },
      { uci: 'g1f3', note: 'Entwicklung + Angriff auf e5.' },
      { uci: 'b8c6', note: 'Deckung von e5.' },
      { uci: 'f1b5', note: 'Der charakteristische Zug: bindet den Verteidiger von e5.' },
      { uci: 'a7a6', note: 'Morphy-Verteidigung – fragt den Läufer direkt nach seinen Absichten.' },
      { uci: 'b5a4', note: 'Weiß hält die Spannung auf der Diagonale a4-e8 aufrecht.' },
    ],
  },
  {
    id: 'op-sicilian',
    name: 'Sizilianische Verteidigung (als Schwarz)',
    eco: 'B20',
    side: 'b',
    summary: 'Asymmetrischer Konter gegen 1.e4 mit aktiver c-Linie und Gegenspiel.',
    moves: [
      { uci: 'e2e4', note: 'Weiß eröffnet im Zentrum.' },
      { uci: 'c7c5', note: 'Sizilianisch! Schwarz kämpft asymmetrisch um d4.' },
      { uci: 'g1f3', note: 'Weiß bereitet d2-d4 vor.' },
      { uci: 'd7d6', note: 'Kontrolliert e5 und bereitet die Läuferentwicklung vor.' },
      { uci: 'd2d4', note: 'Weiß sprengt das Zentrum.' },
      { uci: 'c5d4', note: 'Schwarz tauscht den Flügelbauern gegen einen weißen Zentrumsbauern.' },
      { uci: 'f3d4', note: 'Weiß schlägt zurück.' },
      { uci: 'g8f6', note: 'Schwarz greift mit Tempo den ungedeckten Bauern e4 an.' },
    ],
  },
  {
    id: 'op-queensgambit',
    name: 'Damengambit',
    eco: 'D06',
    side: 'w',
    summary: 'Solider positioneller Kampf ums Damenflügel- und e4-Zentrum.',
    moves: [
      { uci: 'd2d4', note: 'Starker Vorstoß im Damenzentrum.' },
      { uci: 'd7d5', note: 'Schwarz verankert den d-Bauern im Zentrum.' },
      { uci: 'c2c4', note: 'Das Damengambit: greift d5 von der Flanke her an.' },
      { uci: 'e7e6', note: 'Abgelehntes Damengambit – sehr solide Bauernkette.' },
      { uci: 'b1c3', note: 'Erhöht den Druck auf das Zentrumsfeld d5.' },
      { uci: 'g8f6', note: 'Natürliche Entwicklung des Königsspringers.' },
      { uci: 'c1g5', note: 'Weiß fesselt den Springer und verstärkt den Druck gegen d5.' },
    ],
  },
  {
    id: 'op-french',
    name: 'Französische Verteidigung (als Schwarz)',
    eco: 'C00',
    side: 'b',
    summary: 'Widerstandsfähige Bauernstruktur mit gezieltem Gegenangriff auf d4.',
    moves: [
      { uci: 'e2e4', note: 'Weiß eröffnet offen.' },
      { uci: 'e7e6', note: 'Französisch: bereitet sofort das starke Zentrum 2…d5 vor.' },
      { uci: 'd2d4', note: 'Weiß errichtet das volle Bauernzentrum.' },
      { uci: 'd7d5', note: 'Gegenschlag direkt im Zentrum!' },
      { uci: 'b1c3', note: 'Weiß verteidigt e4 mit der Figur.' },
      { uci: 'g8f6', note: 'Druck auf e4 – klassische Variante.' },
    ],
  },
  {
    id: 'op-london',
    name: 'London System',
    eco: 'D02',
    side: 'w',
    summary: 'Zuverlässige Pyramiden-Struktur für Weiß, leicht zu merken & fast immer spielbar.',
    moves: [
      { uci: 'd2d4', note: 'Zentrum besetzen.' },
      { uci: 'd7d5', note: 'Schwarz antwortet im Zentrum.' },
      { uci: 'c1f4', note: 'Der London-Läufer verlässt zuerst die Bauernkette!' },
      { uci: 'g8f6', note: 'Schwarz entwickelt den Springer.' },
      { uci: 'e2e3', note: 'Schließt die Kette stabil mit Läufer außen.' },
      { uci: 'e7e6', note: 'Schwarz baut ebenfalls ruhig auf.' },
      { uci: 'g1f3', note: 'Kontrolliert e5 und bereitet c2-c3 + h2-h3 vor.' },
    ],
  },
];

