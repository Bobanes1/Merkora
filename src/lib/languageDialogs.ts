/**
 * Offline Everyday Spoken & Interactive Roleplay Dialogs (EN, FR, ES, IT):
 * Evaluates both microphone Web Speech transcripts and typed replies with accent tolerance.
 * Pure – tested in scripts/test-srs.mts.
 */
import type { DrillLang } from './languageDrills';

export type DialogTurn = {
  id: string;
  speaker: string;
  promptText: string;
  translation: string;
  userGoal: string;
  keywords: string[][]; // array of synonym groups; each group counts as 1 hit if any word matches
  sampleAnswer: string;
  starterChips: string[];
};

export type LanguageDialogScenario = {
  id: string;
  lang: Exclude<DrillLang, 'la'>;
  title: string;
  level: 'A1–A2' | 'A2–B1';
  situation: string;
  turns: DialogTurn[];
};

export const LANGUAGE_DIALOGS: LanguageDialogScenario[] = [
  // ENGLISH
  {
    id: 'dlg-en-cafe',
    lang: 'en',
    title: 'Ordering at a Café',
    level: 'A1–A2',
    situation: 'Du stehst in einem kleinen Café in London und möchtest etwas bestellen.',
    turns: [
      {
        id: 't1',
        speaker: 'Barista',
        promptText: 'Hi there! What can I get for you today?',
        translation: 'Hallo! Was darf ich dir heute bringen?',
        userGoal: 'Begrüße kurz und bestelle höflich einen Kaffee oder Tee.',
        keywords: [['coffee', 'espresso', 'latte', 'tea', 'cappuccino'], ['please', 'like', 'have', 'get']],
        sampleAnswer: 'Hi! Could I have a coffee, please?',
        starterChips: ['Could I have a coffee, please?', 'I would like a tea, please.', 'One cappuccino, please.'],
      },
      {
        id: 't2',
        speaker: 'Barista',
        promptText: 'Sure! Would you like to drink it here or take away?',
        translation: 'Gerne! Möchtest du hier trinken oder mitnehmen?',
        userGoal: 'Sag, ob du hier trinken („have here“) oder mitnehmen („take away“) möchtest.',
        keywords: [['here', 'stay', 'take', 'away', 'go']],
        sampleAnswer: 'To have here, please.',
        starterChips: ['To have here, please.', 'Take away, please.', 'I will drink it here.'],
      },
      {
        id: 't3',
        speaker: 'Barista',
        promptText: 'Anything to eat? We have fresh croissants and muffins.',
        translation: 'Noch etwas zu essen? Wir haben frische Croissants und Muffins.',
        userGoal: 'Nimm etwas dazu oder lehne höflich ab.',
        keywords: [['croissant', 'muffin', 'no', 'nothing', 'thanks', 'thank', 'just']],
        sampleAnswer: 'No thanks, just the coffee.',
        starterChips: ['Yes, a croissant please.', 'No thanks, just the coffee.', 'One muffin, please.'],
      },
      {
        id: 't4',
        speaker: 'Barista',
        promptText: 'That comes to £3.50. How would you like to pay?',
        translation: 'Das macht 3,50 £. Wie möchtest du bezahlen?',
        userGoal: 'Sag, ob du mit Karte oder bar zahlst und bedanke dich.',
        keywords: [['card', 'cash', 'pay'], ['thank', 'thanks', 'please']],
        sampleAnswer: 'By card, please. Thank you!',
        starterChips: ['By card, please. Thank you!', 'With cash, thanks.', 'Can I pay by card?'],
      },
    ],
  },
  {
    id: 'dlg-en-interview',
    lang: 'en',
    title: 'Short Job Check-in',
    level: 'A2–B1',
    situation: 'Kurzes Kennenlernen für ein Praktikum im internationalen Team.',
    turns: [
      {
        id: 't1',
        speaker: 'Recruiter',
        promptText: 'Nice to meet you! Could you briefly introduce yourself?',
        translation: 'Schön Sie kennenzulernen! Könnten Sie sich kurz vorstellen?',
        userGoal: 'Stelle dich kurz mit Name oder Studium/Beruf vor.',
        keywords: [['name', 'am', 'im', 'study', 'studying', 'work', 'student']],
        sampleAnswer: 'Hi, my name is Alex and I am studying computer science.',
        starterChips: ['My name is Alex and I am a student.', 'I am currently studying in Zurich.', 'Nice to meet you, I work in IT.'],
      },
      {
        id: 't2',
        speaker: 'Recruiter',
        promptText: 'Great! What motivates you to join our team?',
        translation: 'Super! Was motiviert Sie, in unserem Team mitzuarbeiten?',
        userGoal: 'Nenne ein Interesse (z. B. lernen, Projekte, Team, Erfahrung).',
        keywords: [['learn', 'team', 'experience', 'project', 'projects', 'excited', 'interested', 'like']],
        sampleAnswer: 'I would love to learn new skills and work in a great team.',
        starterChips: ['I want to gain practical experience.', 'I enjoy working in a team.', 'I am very interested in your projects.'],
      },
      {
        id: 't3',
        speaker: 'Recruiter',
        promptText: 'Thank you! Do you have any questions for us?',
        translation: 'Danke! Haben Sie noch Fragen an uns?',
        userGoal: 'Stelle eine Frage oder bedanke dich höflich.',
        keywords: [['question', 'questions', 'team', 'when', 'how', 'thank', 'thanks', 'start']],
        sampleAnswer: 'Yes, when would the internship start? Thank you!',
        starterChips: ['When would the role start?', 'How big is the team?', 'No further questions, thank you!'],
      },
    ],
  },

  // FRENCH
  {
    id: 'dlg-fr-boulangerie',
    lang: 'fr',
    title: 'À la boulangerie',
    level: 'A1–A2',
    situation: 'Morgens in einer Pariser Bäckerei bestellst du Brot und Gebäck.',
    turns: [
      {
        id: 't1',
        speaker: 'Boulangère',
        promptText: 'Bonjour ! Qu’est-ce que je vous sers aujourd’hui ?',
        translation: 'Guten Tag! Was darf ich Ihnen heute geben?',
        userGoal: 'Begrüße mit „Bonjour“ und bestelle ein Croissant oder Baguette.',
        keywords: [['bonjour', 'salut'], ['croissant', 'baguette', 'pain']],
        sampleAnswer: 'Bonjour ! Je voudrais un croissant, s’il vous plaît.',
        starterChips: ['Bonjour ! Je voudrais un croissant, s’il vous plaît.', 'Bonjour ! Une baguette, s’il vous plaît.', 'Je prends un pain au chocolat.'],
      },
      {
        id: 't2',
        speaker: 'Boulangère',
        promptText: 'Très bien. Avec ceci ?',
        translation: 'Sehr gut. Darf es noch etwas dazu sein?',
        userGoal: 'Bestelle noch ein Getränk/Baguette oder sag „C’est tout, merci“.',
        keywords: [['tout', 'merci', 'non', 'baguette', 'cafe', 'oui']],
        sampleAnswer: 'Non merci, c’est tout.',
        starterChips: ['Non merci, c’est tout.', 'Oui, une baguette aussi.', 'Un café, s’il vous plaît.'],
      },
      {
        id: 't3',
        speaker: 'Boulangère',
        promptText: 'Ça fait deux euros cinquante. Vous réglez par carte ?',
        translation: 'Das macht 2,50 €. Zahlen Sie mit Karte?',
        userGoal: 'Bestätige Karte oder bar und verabschiede dich freundlich.',
        keywords: [['oui', 'carte', 'especes'], ['merci', 'bonne', 'journee', 'revoir']],
        sampleAnswer: 'Oui, par carte. Merci, bonne journée !',
        starterChips: ['Oui, par carte. Merci beaucoup !', 'En espèces, s’il vous plaît. Merci !', 'Oui, par carte. Bonne journée !'],
      },
    ],
  },
  {
    id: 'dlg-fr-hotel',
    lang: 'fr',
    title: 'Check-in à l’hôtel',
    level: 'A2–B1',
    situation: 'Ankunft an der Hotelrezeption in Lyon.',
    turns: [
      {
        id: 't1',
        speaker: 'Réception',
        promptText: 'Bonsoir ! Bienvenue. Avez-vous une réservation ?',
        translation: 'Guten Abend! Willkommen. Haben Sie eine Reservierung?',
        userGoal: 'Beantworte, dass du ein Zimmer reserviert hast.',
        keywords: [['oui', 'bonjour', 'bonsoir'], ['reservation', 'reserve', 'chambre']],
        sampleAnswer: 'Bonsoir ! Oui, j’ai une réservation pour une chambre.',
        starterChips: ['Bonsoir ! Oui, j’ai une réservation.', 'Oui, j’ai réservé une chambre.', 'Oui, au nom de Martin.'],
      },
      {
        id: 't2',
        speaker: 'Réception',
        promptText: 'Parfait. Le petit déjeuner est servi de 7h à 10h.',
        translation: 'Perfekt. Frühstück gibt es von 7 bis 10 Uhr.',
        userGoal: 'Bedanke dich oder frage kurz nach WLAN („wifi“) / Zimmernummer.',
        keywords: [['merci', 'wifi', 'cle', 'chambre', 'parfait']],
        sampleAnswer: 'Merci beaucoup ! Quel est le mot de passe wifi ?',
        starterChips: ['Merci beaucoup ! C’est parfait.', 'Merci ! Quel est le code wifi ?', 'Très bien, quelle est ma chambre ?'],
      },
    ],
  },

  // SPANISH
  {
    id: 'dlg-es-tapas',
    lang: 'es',
    title: 'En el restaurante',
    level: 'A1–A2',
    situation: 'Abendessen in einer kleinen Tapas-Bar in Madrid.',
    turns: [
      {
        id: 't1',
        speaker: 'Camarero',
        promptText: '¡Buenas tardes! ¿Qué desean tomar?',
        translation: 'Guten Abend! Was möchten Sie trinken/bestellen?',
        userGoal: 'Begrüße und bestelle etwas zu trinken (z. B. agua, café) oder Tapas.',
        keywords: [['hola', 'buenas'], ['agua', 'cafe', 'tapas', 'cerveza', 'vino', 'quiero', 'quisiera']],
        sampleAnswer: '¡Buenas tardes! Quiero un agua y unas tapas, por favor.',
        starterChips: ['¡Buenas tardes! Un agua, por favor.', 'Quisiera unas tapas, por favor.', 'Para mí un café, gracias.'],
      },
      {
        id: 't2',
        speaker: 'Camarero',
        promptText: '¡Enseguida! ¿Algo más para comer?',
        translation: 'Kommt sofort! Noch etwas zu essen?',
        userGoal: 'Frage nach der Rechnung („la cuenta“) oder sag „Nada más, gracias“.',
        keywords: [['nada', 'mas', 'gracias', 'cuenta', 'paella', 'no']],
        sampleAnswer: 'Nada más, muchas gracias.',
        starterChips: ['Nada más, gracias.', 'La cuenta, por favor.', 'Sí, una paella por favor.'],
      },
    ],
  },
  {
    id: 'dlg-es-way',
    lang: 'es',
    title: 'Preguntar el camino',
    level: 'A1–A2',
    situation: 'Du suchst den Bahnhof in Barcelona.',
    turns: [
      {
        id: 't1',
        speaker: 'Passant',
        promptText: '¡Hola! ¿En qué puedo ayudarte?',
        translation: 'Hallo! Wobei kann ich dir helfen?',
        userGoal: 'Frage höflich, wo der Bahnhof („estación“) oder das Museum ist.',
        keywords: [['donde', 'esta', 'busco'], ['estacion', 'museo', 'metro', 'centro']],
        sampleAnswer: 'Perdón, ¿dónde está la estación, por favor?',
        starterChips: ['¿Dónde está la estación, por favor?', 'Busco el metro, por favor.', '¿Cómo llego al centro?'],
      },
      {
        id: 't2',
        speaker: 'Passant',
        promptText: 'Sigue todo recto y gira a la izquierda en el semáforo.',
        translation: 'Geh geradeaus und biege an der Ampel links ab.',
        userGoal: 'Bedanke dich herzlich und sag „Hasta luego“ oder „Adiós“.',
        keywords: [['gracias', 'muchas'], ['adios', 'luego', 'perfecto', 'vale']],
        sampleAnswer: '¡Muchas gracias! ¡Hasta luego!',
        starterChips: ['¡Muchas gracias! ¡Hasta luego!', '¡Perfecto, muchas gracias!', 'Gracias, adiós.'],
      },
    ],
  },

  // ITALIAN
  {
    id: 'dlg-it-gelato',
    lang: 'it',
    title: 'In gelateria',
    level: 'A1–A2',
    situation: 'Du bestellst ein Eis in einer Eisdiele in Rom.',
    turns: [
      {
        id: 't1',
        speaker: 'Gelataio',
        promptText: 'Ciao! Che gusti preferisci oggi?',
        translation: 'Hallo! Welche Sorten möchtest du heute?',
        userGoal: 'Wähle eine Sorte oder bestelle höflich ein Eis („un gelato“ / „vorrei“).',
        keywords: [['ciao', 'buongiorno'], ['cioccolato', 'fragola', 'limone', 'gelato', 'vorrei']],
        sampleAnswer: 'Ciao! Vorrei un gelato al cioccolato, per favore.',
        starterChips: ['Ciao! Vorrei cioccolato e fragola.', 'Un gelato al limone, per favore.', 'Buongiorno! Cioccolato, grazie.'],
      },
      {
        id: 't2',
        speaker: 'Gelataio',
        promptText: 'Cono o coppetta?',
        translation: 'Waffel (Cono) oder Becher (Coppetta)?',
        userGoal: 'Entscheide dich für Cono oder Coppetta und sag „grazie“.',
        keywords: [['cono', 'coppetta'], ['grazie', 'favore', 'perfetto']],
        sampleAnswer: 'In un cono, per favore. Grazie!',
        starterChips: ['Cono, per favore. Grazie!', 'Coppetta, grazie!', 'Un cono, grazie mille!'],
      },
    ],
  },
  {
    id: 'dlg-it-train',
    lang: 'it',
    title: 'Alla stazione',
    level: 'A2–B1',
    situation: 'Du kaufst eine Fahrkarte nach Florenz.',
    turns: [
      {
        id: 't1',
        speaker: 'Biglietteria',
        promptText: 'Buongiorno! Dove desidera andare?',
        translation: 'Guten Tag! Wohin möchten Sie fahren?',
        userGoal: 'Sag, dass du ein Ticket nach Florenz („Firenze“) möchtest.',
        keywords: [['biglietto', 'firenze', 'milano', 'roma', 'andare', 'vorrei']],
        sampleAnswer: 'Buongiorno! Vorrei un biglietto per Firenze.',
        starterChips: ['Buongiorno! Un biglietto per Firenze, per favore.', 'Vorrei andare a Firenze.', 'Un biglietto per Roma, grazie.'],
      },
      {
        id: 't2',
        speaker: 'Biglietteria',
        promptText: 'Ecco il biglietto. Il treno parte dal binario tre.',
        translation: 'Hier ist das Ticket. Der Zug fährt von Gleis 3.',
        userGoal: 'Bedanke dich und wünsche einen schönen Tag.',
        keywords: [['grazie', 'mille'], ['giornata', 'arrivederci', 'ciao', 'perfetto']],
        sampleAnswer: 'Grazie mille! Buona giornata!',
        starterChips: ['Grazie mille! Buona giornata!', 'Perfetto, grazie e arrivederci!', 'Molte grazie!'],
      },
    ],
  },
];

function stripAccents(s: string): string {
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ß/g, 'ss')
    .replace(/[’'`]/g, ' ')
    .replace(/[^\p{L}\p{N}\s]/gu, ' ');
}

export type DialogTurnEvaluation = {
  tier: 'perfect' | 'good' | 'retry';
  score: number;
  matched: string[];
  missingHints: string[];
  feedback: string;
};

/** Evaluates a learner's spoken or typed reply against expected semantic keyword groups with accent tolerance. */
export function evaluateDialogTurn(input: string, turn: DialogTurn): DialogTurnEvaluation {
  const clean = stripAccents(input).trim();
  if (!clean) {
    return {
      tier: 'retry',
      score: 0,
      matched: [],
      missingHints: turn.keywords.map((g) => g[0]),
      feedback: 'Sprich oder tippe zuerst eine kurze Antwort ein.',
    };
  }
  const words = new Set(clean.split(/\s+/).filter(Boolean));
  const matched: string[] = [];
  const missingHints: string[] = [];

  for (const group of turn.keywords) {
    const hit = group.find((kw) => words.has(stripAccents(kw).trim()));
    if (hit) matched.push(hit);
    else missingHints.push(group[0]);
  }

  const ratio = turn.keywords.length > 0 ? matched.length / turn.keywords.length : 1;
  const score = Math.round(ratio * 100);
  if (ratio >= 0.99 || (turn.keywords.length >= 2 && matched.length >= turn.keywords.length - 1 && words.size >= 4)) {
    return {
      tier: 'perfect',
      score: Math.max(90, score),
      matched,
      missingHints,
      feedback: 'Klasse! Natürlich und passend geantwortet.',
    };
  }
  if (matched.length >= 1) {
    return {
      tier: 'good',
      score: Math.max(60, score),
      matched,
      missingHints,
      feedback: `Verständlich! Tipp für noch mehr Natürlichkeit: ${missingHints.join(' / ')}`,
    };
  }
  return {
    tier: 'retry',
    score: 25,
    matched,
    missingHints,
    feedback: `Noch nicht ganz – versuch Stichwörter wie „${missingHints.slice(0, 2).join('“ / „')}“ einzubauen.`,
  };
}
