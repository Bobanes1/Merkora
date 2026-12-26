/**
 * Flagship Offline Course: „Medizin, Anatomie & Gesundheit“ (`starter-medicine`, domain `'general'`).
 * PART 1 (Stages 1–3 · 12 Deep Lessons · 3 Cheatsheets · 3 Handcrafted 5-Task Stage Tests · 3 Stage Projects).
 * Rein edukativer Wissens- und Lernkurs – ersetzt keine ärztliche Beratung, Diagnose oder Behandlung.
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildMedicineStagesA(now = Date.now()): Stage[] {
  /* ============================================================================
     SHARED DIAGRAMS (reused safely in figures & makeLabelTask)
     ============================================================================ */

  const skinLayersDiagram: Diagram = {
    type: 'layers',
    title: 'Die 3 Schichten der menschlichen Haut (Cutis)',
    layers: [
      { label: 'Oberhaut (Epidermis)', note: 'Äußerste Schutzbarriere aus verhornten Zellen, gefäßfrei, erneuert sich alle ~28 Tage' },
      { label: 'Lederhaut (Dermis)', note: 'Straffes Bindegewebe (Kollagen/Elastin) mit Blutgefäßen, Nerven, Haarwurzeln & Drüsen' },
      { label: 'Unterhaut (Subkutis)', note: 'Lockeres Binde- und Fettgewebe als Kälteschutz, Stoßdämpfer & Energiespeicher' },
    ],
  };

  const jointCalloutDiagram: Diagram = {
    type: 'callout',
    title: 'Aufbau eines echten Gelenks (Diarthrose)',
    subject: 'Echtes Gelenk',
    parts: [
      { side: 'left', label: 'Gelenkkopf & Gelenkpfanne', note: 'Passgenaue Knochenenden bestimmen die Bewegungsrichtung' },
      { side: 'left', label: 'Gelenkknorpel (Hyalin)', note: 'Glatte, druckelastische Gleitschicht ohne eigene Blutgefäße' },
      { side: 'right', label: 'Gelenkspalt & Gelenkschmiere (Synovia)', note: 'Ernährt den Knorpel und verringert Reibung auf ein Minimum' },
      { side: 'right', label: 'Gelenkkapsel & Bänder', note: 'Umschließen das Gelenk luftdicht und geben mechanische Führung' },
    ],
  };

  const ekgFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Abschnitte eines normalen EKG-Herzzyklus',
    steps: [
      'P-Welle (Vorhoferregung)',
      'PQ-Zeit (AV-Verzögerung)',
      'QRS-Komplex (Kammererregung)',
      'ST-Strecke (Kammern voll erregt)',
      'T-Welle (Erregungsrückbildung)',
    ],
    highlight: 'QRS-Komplex (Kammererregung)',
  };

  const liverConceptDiagram: Diagram = {
    type: 'concept',
    title: 'Die Leber (Hepar) als zentrales Stoffwechsel-Labor',
    center: 'Leber (über Pfortader gespeist)',
    branches: [
      'Entgiftung (Alkohol, Medikamente, Ammoniak → Harnstoff)',
      'Glykogenspeicher (Blutzucker-Puffer)',
      'Gallenproduktion (Fett-Emulgierung im Darm)',
      'Eiweiß-Synthese (Gerinnungsfaktoren & Albumin)',
    ],
    highlight: 'Leber (über Pfortader gespeist)',
  };

  const cellRespFlowDiagram: Diagram = {
    type: 'flow',
    title: 'Die 4 Stationen der aeroben Zellatmung',
    steps: [
      '1. Glykolyse (Zytoplasma: Glukose → 2 Pyruvat)',
      '2. Pyruvat-Oxidation (Übergang ins Mitochondrium)',
      '3. Citratzyklus (Matrix: CO₂ + NADH/FADH₂)',
      '4. Atmungskette (Innere Membran: O₂ + ~26–28 ATP)',
    ],
    highlight: '4. Atmungskette (Innere Membran: O₂ + ~26–28 ATP)',
  };

  /* ============================================================================
     STUFE 1: ZELLE, GEWEBE & BEWEGUNGSAPPARAT
     ============================================================================ */

  const s1: Stage = {
    id: 'smed-st1',
    name: 'Stufe 1: Zelle, Gewebe & Bewegungsapparat',
    goal: 'Den Bauplan des Körpers von der Zelle über die 4 Grundgewebe und die Haut bis hin zu Knochen, Gelenken und Muskelkontraktion anschaulich verstehen und alltagsnah anwenden.',
    sheet: `# Medizin, Anatomie & Gesundheit Stufe 1 – Spickzettel

> **Wichtiger Hinweis:** Dieser Kurs ist ein reiner **Wissens- und Lernkurs** zur Anatomie und Physiologie. Er ersetzt niemals eine ärztliche Beratung, Untersuchung, Diagnose oder Behandlung.

- **Bauplan des Körpers:** Zelle → Gewebe → Organ → Organsystem → Organismus.
- **Zelle & Organellen:**
  - **Zellmembran:** Selektiv durchlässige Lipiddoppelschicht – regelt den Stofftransport.
  - **Zellkern (Nucleus):** Enthält die **DNA** (Erbsubstanz, komplementäre Basenpaare **A–T** und **C–G**).
  - **Ribosomen & ER (Endoplasmatisches Retikulum):** Werkstätten für Eiweiße (Proteine); der **Golgi-Apparat** verpackt und versendet sie.
  - **Mitochondrien:** „Kraftwerke der Zelle“ – produzieren die Energiewährung **ATP** durch Zellatmung.
- **Mitose vs. Meiose:**
  - **Mitose** (normale Zellteilung): Aus 1 Körperzelle (46 Chromosomen, diploid) entstehen **2 erbgleiche Tochterzellen** (46) für Wachstum & Reparatur.
  - **Meiose** (Reifeteilung): Aus 1 Urkeimzelle entstehen **4 genetisch unterschiedliche Keimzellen** (Ei-/Samenzellen) mit halbiertem Chromosomensatz (**23**, haploid).
- **Die 4 Grundgewebe:** **Epithelgewebe** (Deck-/Drüsengewebe), **Binde- und Stützgewebe** (Knorpel, Knochen, Blut, Fett), **Muskelgewebe** (Bewegung), **Nervengewebe** (Reizleitung).
- **Die 3 Hautschichten (Cutis):** **Oberhaut (Epidermis)** (gefäßfrei, Hornschicht) → **Lederhaut (Dermis)** (Blutgefäße, Nerven, Kollagen) → **Unterhaut (Subkutis)** (Fettpolster, Isolation). **Wundheilung:** Blutstillung → Entzündung/Reinigung → Neubildung (Granulation) → Umbau/Narbenreifung.
- **Skelett, Knochen & Gelenke:** ~**206 Knochen** beim Erwachsenen. Außen dichte **Rindenschicht (Kompakta)**, innen leichtes **Schwammbälkchenwerk (Spongiosa)**; **Knochenaufbauzellen (Osteoblasten)** bauen auf, **Knochenabbauzellen (Osteoklasten)** bauen ab. **Gelenktypen:** Kugelgelenk (Schulter/Hüfte), Scharniergelenk (Ellenbogen/Finger), Sattelgelenk (Daumen), Drehgelenk (Unterarm/Atlas-Axis). **Knorpel & Bandscheiben** sind gefäßfrei und ernähren sich durch **Diffusion bei Bewegung** („Schwammprinzip“).
- **Muskulatur & Kontraktion:** **Skelettmuskulatur** (willkürlich, quergestreift), **Herzmuskulatur** (unwillkürlich, quergestreift), **glatte Muskulatur** (unwillkürlich, Gefäße/Organe). In der kleinsten Einheit (**Sarkomer**) ziehen **Myosinköpfchen** die **Aktinfilamente** nach innen (**Gleitfilamenttheorie**, ausgelöst durch $Ca^{2+}$). **ATP** liefert Energie für den Kraftschlag **und** löst Myosin wieder (fehlt ATP → Totenstarre). **Muskelkater** entsteht durch feine **Mikrorisse** in den Sarkomeren (Z-Scheiben), nicht durch „Milchsäure“.`,
    lessons: [
      /* ---------- Lektion 1 ---------- */
      {
        id: 'smed-l1',
        title: 'Bauplan des Körpers & Zelle: Organellen, DNA, Mitose & Meiose',
        goal: 'Die wichtigsten Zellorganellen und die DNA-Struktur sicher erklären sowie Körperzellteilung (Mitose) und Keimzellbildung (Meiose) sauber voneinander abgrenzen.',
        set: makeSet('smed-l1-set', now, {
          kind: 'general',
          topic: 'Zelle, Organellen, DNA, Mitose & Meiose',
          intro: 'Rund 30 Billionen winzige Zellen bauen deinen gesamten Körper auf — jede einzelne arbeitet wie eine hochorganisierte Miniaturstadt. In dieser Lektion lernst du die Organellen, die DNA und die zwei Arten der Zellteilung kennen. (Hinweis: Dies ist ein reiner Wissens- und Lernkurs und ersetzt keine ärztliche Diagnose.)',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Blick ins Mikroskop: Die Stadt in jeder Zelle',
            role: 'Zellbiologie-Entdecker:in',
            setting: 'Warum braucht eine Herzmuskelzelle tausende Mitochondrien, während sich Hautzellen alle paar Wochen komplett neu teilen?',
            goal: 'Ordne jedem Zellbestandteil seine Aufgabe zu, entschlüssle den DNA-Bauplan und unterscheide Mitose von Meiose.',
          },
          hook: {
            title: 'Erst schätzen: Was unterscheidet deine Hautzelle von deiner Herzmuskelzelle?',
            text: 'Eine Hautzelle an deinem Finger sieht völlig anders aus als eine schlagende Herzmuskelzelle. Doch was steckt in ihrem jeweiligen Zellkern?',
            analogy: 'Wie zwei Köche, die genau dasselbe dicke Kochbuch im Regal haben — nur schlägt der eine das Kapitel „Schutzschicht“ auf und der andere „Ausdauer-Motor“.',
            check: {
              type: 'choice',
              q: 'Besitzen eine gesunde Hautzelle und eine Herzmuskelzelle desselben Menschen dieselbe DNA?',
              options: [
                'Ja — beide enthalten praktisch den identischen Bauplan (46 Chromosomen), lesen aber unterschiedliche Gene ab',
                'Nein — eine Hautzelle hat nur Haut-Gene und eine Herzzelle nur Herz-Gene',
                'Hautzellen besitzen überhaupt keine DNA',
              ],
              correct: 0,
              why: 'Genau! Fast alle Körperzellen tragen denselben kompletten Bauplan im Zellkern; durch Genregulation spezialisieren sie sich für ihre Aufgabe.',
            },
          },
          glossary: [
            { term: 'Zellmembran', def: 'Dünne, selektiv durchlässige Hülle aus einer Fett-Doppelschicht (Lipiddoppelschicht), die die Zelle begrenzt und den Stoffaustausch steuert.' },
            { term: 'Mitochondrien', def: 'Zellorganellen mit eigener Doppelmembran („Kraftwerke der Zelle“), die aus Nährstoffen und Sauerstoff die Zellenergie ATP gewinnen.' },
            { term: 'Ribosomen', def: 'Winzige Eiweiß-Fabriken in der Zelle, die nach der Bauanleitung der DNA (über mRNA) Proteine zusammensetzen.' },
            { term: 'DNA (Desoxyribonukleinsäure)', def: 'Strickleiterförmige Doppelhelix im Zellkern, deren Basenfolge (A–T und C–G) alle Erbinformationen speichert.' },
            { term: 'Mitose', def: 'Normale Körperzellteilung: Aus einer Mutterzelle entstehen zwei erbgleiche Tochterzellen mit vollständigem Chromosomensatz (46).' },
            { term: 'Meiose', def: 'Reifeteilung zur Bildung von Keimzellen (Ei- und Samenzellen): Halbiert die Chromosomenzahl auf 23 und mischt Erbanlagen neu.' },
          ],
          bites: [
            {
              title: 'Vom Baustein zum Organismus & die clevere Zellmembran',
              text: 'Unser Körper ist streng hierarchisch aufgebaut: Viele gleichartige **Zellen** bilden ein **Gewebe** (z. B. Muskelgewebe), verschiedene Gewebe formen ein **Organ** (z. B. Herz), und mehrere Organe arbeiten als **Organsystem** (z. B. Herz-Kreislauf-System) zusammen. Jede einzelne Zelle wird von der **Zellmembran** umschlossen — einer beweglichen **Fett-Doppelschicht** (Lipiddoppelschicht) mit eingebauten Kanal- und Transport-Eiweißen. Sie ist **selektiv durchlässig**: Sauerstoff und kleine unpolare Teilchen schlüpfen einfach durch, während Zucker oder geladene Salze (Ionen) kontrollierte „Tore“ passieren müssen.',
              analogy: 'Die Zellmembran ist kein starrer Betonwall, sondern eher wie eine gut bewachte Stadtmauer mit maßgeschneiderten Schleusen für Lieferanten und Abfall.',
              takeaway: 'Die Zelle ist die kleinste lebende Einheit des Körpers; ihre Zellmembran schützt sie und steuert präzise, was hinein- und hinausdarf.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die Zellmembran ist völlig dicht und lässt keinerlei Stoffe in die Zelle hinein oder aus ihr heraus.',
                answer: false,
                why: 'Falsch! Sie ist selektiv durchlässig (semipermeabel): Lebenswichtige Nährstoffe und Sauerstoff gelangen hinein, Abfallstoffe hinaus.',
              },
            },
            {
              title: 'Die Arbeitsteilung in der Zelle: Zellkern, Ribosomen, Golgi & Mitochondrien',
              text: 'Im Inneren der Zelle — im wässrigen **Zellplasma (Zytoplasma)** — teilen sich spezialisierte „Mini-Organe“ (**Organellen**) die Arbeit:\n- **Zellkern (Nucleus):** Das Archiv mit unserer **DNA** — einer gedrehten Doppelhelix, deren Sprossen streng komplementäre **Basenpaare** bilden: **Adenin (A)** bindet immer an **Thymin (T)** (2 Wasserstoffbrücken), **Cytosin (C)** immer an **Guanin (G)** (3 Wasserstoffbrücken).\n- **Ribosomen & Endoplasmatisches Retikulum (ER):** Die Werkstätten, in denen aus der kopierten DNA-Bauanleitung (mRNA) **Eiweiße (Proteine)** wie Enzyme, Hormone oder Muskelfasern gebaut werden.\n- **Golgi-Apparat:** Die „Poststelle“ — verändert, sortiert und verpackt fertige Proteine in kleine Transportbläschen (**Vesikel**).\n- **Mitochondrien:** Die **Kraftwerke** — wandeln Nährstoffe mit Sauerstoff in die universelle Energiewährung **ATP** (Adenosintriphosphat) um.',
              analogy: 'Zellkern = Rathaus-Archiv, Ribosomen = Werkbank, Golgi-Apparat = Paketzentrum, Mitochondrien = Kraftwerk mit Stromnetz (ATP).',
              takeaway: 'DNA im Zellkern liefert den Bauplan, Ribosomen bauen Proteine, der Golgi-Apparat verschickt sie und Mitochondrien liefern die ATP-Energie.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welche Zellorganellen sind hauptsächlich dafür zuständig, aus Nährstoffen und Sauerstoff die Zellenergie ATP bereitzustellen?',
                options: [
                  'Golgi-Apparat',
                  'Mitochondrien',
                  'Zellmembran',
                ],
                correct: 1,
                why: 'Richtig! In den Mitochondrien läuft der Hauptteil der Zellatmung ab — deshalb haben besonders aktive Zellen (Herz, Muskeln, Leber) besonders viele davon.',
              },
            },
            {
              title: 'Zwei Arten der Zellteilung: Mitose vs. Meiose',
              text: 'Sekündlich sterben Millionen alter Zellen ab (z. B. in Haut und Darm) und werden ersetzt. Dafür sorgt die **Mitose** (normale Körperzellteilung): Die Zelle verdoppelt ihre 46 Chromosomen und teilt sich in **2 erbgleiche, diploide Tochterzellen** (jeweils 46 Chromosomen, also 23 Paare). Ganz anders läuft die **Meiose** (Reifeteilung) in den Eierstöcken bzw. Hoden ab: In zwei Teilungsschritten entstehen **4 genetisch unterschiedliche, haploide Keimzellen** (Eizellen oder Spermien) mit nur **23 einzelnen Chromosomen**. Erst bei der Befruchtung verschmelzen $23 + 23$ wieder zu einem vollständigen Satz von **46 Chromosomen**!',
              contrast: {
                myth: '„Mitose und Meiose machen beide einfach Kopien derselben Zelle.“',
                reality: 'Die **Mitose** erhält die Chromosomenzahl (46 → 46) und erzeugt identische Körperzellen; die **Meiose** halbiert sie (46 → 23) und sorgt durch Neukombination für genetische Vielfalt.',
                why: 'Würden Ei- und Samenzellen durch Mitose entstehen, hätte jedes Kind 92 Chromosomen — die Meiose hält den Chromosomensatz über Generationen konstant.',
              },
              takeaway: 'Mitose = identischer Nachschub für den Körper (46 → 2 × 46); Meiose = halbierte, neu gemischte Keimzellen für die Fortpflanzung (46 → 4 × 23).',
              figure: 2,
              check: {
                type: 'gap',
                prompt: 'Bei der Bildung von menschlichen Ei- und Samenzellen halbiert die {{1}} den Chromosomensatz von 46 auf 23 Chromosomen.',
                answer: ['Meiose'],
                options: ['Mitose', 'Meiose', 'Osmose', 'Diffusion'],
                why: 'Nur die Meiose (Reifeteilung) halbiert den doppelten (diploiden) Satz auf den einfachen (haploiden) Satz von 23 Chromosomen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktive Übersicht einer menschlichen Zelle — tippe die Organellen an, um ihre Aufgaben zu vergleichen.',
              diagram: {
                type: 'preset',
                title: 'Aufbau einer menschlichen Zelle',
                preset: 'zelle',
              },
            },
            {
              caption: 'Die DNA-Doppelhelix im Zellkern: A paart sich stets mit T, C stets mit G.',
              diagram: {
                type: 'preset',
                title: 'DNA-Doppelhelix & Basenpaarung',
                preset: 'dna',
              },
            },
            {
              caption: 'Mitose (Wachstum & Reparatur) und Meiose (Keimzellen) im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Mitose vs. Meiose beim Menschen',
                columns: [
                  {
                    title: 'Mitose (Körperzellen)',
                    items: ['1 Teilungsschritt', 'Ergebnis: 2 erbgleiche Tochterzellen', 'Chromosomen: 46 → 46 (diploid)', 'Zweck: Wachstum, Haut-/Wundheilung'],
                  },
                  {
                    title: 'Meiose (Keimzellen)',
                    items: ['2 Teilungsschritte', 'Ergebnis: 4 genetisch verschiedene Zellen', 'Chromosomen: 46 → 23 (haploid)', 'Zweck: Ei- & Samenzellen, Vielfalt'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Eine Herzmuskelzelle schlägt ein Leben lang rund 70-mal pro Minute, während eine ruhige Fettzelle vor allem Energie speichert. Wie unterscheiden sich beide Zellen in ihrem Organellen-Aufbau, obwohl beide durch Mitose aus derselben befruchteten Eizelle stammen?',
            steps: [
              'Gemeinsame Herkunft prüfen: Beide entstanden über zahllose Mitosen aus einer einzigen befruchteten Eizelle und tragen deshalb exakt dieselben 46 Chromosomen (DNA) im Zellkern.',
              'Unterschiedlichen Energiebedarf ableiten: Die Herzmuskelzelle verbraucht ununterbrochen riesige Mengen ATP für jede Kontraktion; die Fettzelle braucht im Ruhezustand deutlich weniger unmittelbare Energie.',
              'Organellen-Ausstattung vergleichen: Die Herzmuskelzelle besitzt extrem viele **Mitochondrien** (bis zu ~30–35 % ihres Zellvolumens!), während die Fettzelle fast vollständig von einem großen Fetttropfen ausgefüllt ist.',
              'Fazit ziehen: Die Form und Organellen-Dichte einer Zelle folgen immer ihrer Funktion („Form follows Function“).',
            ],
            answer: 'Gleiche DNA im Kern, aber stark unterschiedliche Organellen-Verteilung: Herzmuskelzellen sind dicht gepackt mit Mitochondrien für Dauer-ATP.',
            checkpoint: {
              afterStep: 2,
              question: 'Welche Organelle ist in einer Drüsenzelle, die täglich große Mengen Verdauungsenzyme nach außen abgibt, neben den Mitochondrien besonders stark ausgebaut?',
              options: [
                'ER, Ribosomen und Golgi-Apparat — weil dort Proteine hergestellt, verpackt und ausgeschleust werden',
                'Keine — Drüsenzellen produzieren Enzyme ohne Ribosomen',
              ],
              correct: 0,
              explain: 'Genau! Enzyme sind Proteine: Ribosomen/ER bauen sie, und der Golgi-Apparat verpackt sie in Vesikel für den Export.',
            },
            whatIf: {
              question: 'Was würde passieren, wenn sich eine verletzte Hautstelle per Meiose statt per Mitose regenerieren würde?',
              answer: 'Die neuen Hautzellen hätten nur noch 23 statt 46 Chromosomen und wären genetisch unvollständig — sie wären nicht lebensfähig. Für Reparatur ist zwingend die Mitose nötig.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 1,
              prompt: 'Klicke in der Zellgrafik auf die Organellen, die als **„Kraftwerke der Zelle“** die Energiewährung ATP herstellen.',
              diagram: {
                type: 'preset',
                title: 'Zellorganellen erkennen',
                preset: 'zelle',
              },
              targetId: 'mitochondrien',
              hints: ['Suche nach den bohnenförmigen, gefalteten Kraftwerken der Zelle.'],
              explain: 'Die Mitochondrien erzeugen über die Zellatmung den Großteil des zellulären ATP.',
            },
            {
              type: 'hotspot',
              afterBite: 1,
              prompt: 'Klicke in der DNA-Doppelhelix auf das **Basenpaar mit 3 Wasserstoffbrücken (Cytosin – Guanin)**.',
              diagram: {
                type: 'preset',
                title: 'Basenpaare in der DNA-Doppelhelix',
                preset: 'dna',
              },
              targetId: 'cg',
              hints: ['A–T bildet 2 Wasserstoffbrücken, das stabilere Paar C–G bildet 3.'],
              explain: 'Cytosin (C) und Guanin (G) verbinden sich über drei Wasserstoffbrücken; Adenin (A) und Thymin (T) über zwei.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Merkmal korrekt der **Mitose** oder der **Meiose** zu.',
              groups: ['Mitose (Körperzellteilung)', 'Meiose (Keimzellbildung)'],
              items: [
                { text: 'Erzeugt 2 genetisch identische Tochterzellen mit je 46 Chromosomen', group: 0 },
                { text: 'Halbiert den Chromosomensatz auf 23 Chromosomen (haploid)', group: 1 },
                { text: 'Ersetzt abgestorbene Haut- und Darmschleimhautzellen', group: 0 },
                { text: 'Läuft in zwei Teilungsschritten ab und erzeugt genetische Vielfalt', group: 1 },
                { text: 'Sorgt für das Körperwachstum vom Säugling zum Erwachsenen', group: 0 },
                { text: 'Bildet Ei- und Samenzellen für die geschlechtliche Fortpflanzung', group: 1 },
              ],
              hints: ['Körperwachstum/Reparatur & 46 → 46 = Mitose; Fortpflanzung/Keimzellen & 46 → 23 = Meiose.'],
              explain: 'Mitose erhält den Bauplan 1:1 für den Körper; Meiose halbiert und mischt ihn für die nächste Generation.',
            },
            {
              type: 'cloze',
              prompt: 'Ergänze die vier Schlüsselbegriffe zum Aufbau einer menschlichen Zelle.',
              text: 'Die {{1}} umgibt die Zelle als selektiv durchlässige Hülle. Im Zellkern liegt die {{2}} als Bauplan. Eiweiße werden an den {{3}} zusammengebaut, während Mitochondrien den Energieträger {{4}} liefern.',
              gaps: [['Zellmembran'], ['DNA', 'DNS'], ['Ribosomen'], ['ATP']],
              distractors: ['Meiose', 'Knorpel'],
              hints: ['1: äußere Hülle; 2: Erbsubstanz; 3: Eiweiß-Fabriken; 4: 3-Buchstaben-Energiewährung.'],
              explain: 'Zellmembran, DNA, Ribosomen und ATP bilden das Grundgerüst jeder menschlichen Körperzelle.',
            },
            {
              type: 'spotError',
              prompt: 'Finale: Ein Lernpartner fasst das Kapitel „Zelle & Teilung“ zusammen — finde die fachlich falsche Aussage und korrigiere sie!',
              context: 'Vorbereitung auf ein Anatomie-Kolloquium zum Thema Zellbiologie.',
              steps: [
                'Alle Körperzellen bis auf wenige Ausnahmen (wie reife rote Blutkörperchen) besitzen einen Zellkern mit 46 Chromosomen.',
                'In der DNA paart sich Adenin (A) immer mit Thymin (T) und Cytosin (C) immer mit Guanin (G).',
                'Nach einer Schürfwunde schließen sich die Hautzellen durch Meiose, damit möglichst viele verschiedene Hautvarianten entstehen.',
                'Der Golgi-Apparat verpackt frisch gebaute Proteine in Vesikel und leitet sie an ihren Zielort weiter.',
              ],
              errorIndex: 2,
              fixes: [
                'Hautzellen erneuern sich bei Verletzungen durch Mitose (erbgleiche diploide Zellen mit 46 Chromosomen), nicht durch Meiose.',
                'In der DNA paart sich Adenin immer mit Guanin.',
                'Der Golgi-Apparat speichert die DNA der Zelle.',
              ],
              correctFix: 0,
              hints: ['Welche Teilungsart braucht eine Wunde: halbierte Keimzellen oder identische Körperzellen?'],
              explain: 'Wundheilung und Gewebeerneuerung erfolgen stets über die Mitose; Meiose findet ausschließlich bei der Bildung von Keimzellen statt.',
            },
          ],
        }),
      },

      /* ---------- Lektion 2 ---------- */
      {
        id: 'smed-l2',
        title: 'Die 4 Grundgewebe & Haut: Epidermis, Dermis, Subkutis & Wundheilung',
        goal: 'Alle 4 Grundgewebe des Menschen sicher unterscheiden, den dreischichtigen Hautaufbau erklären und die 4 Phasen der Wundheilung nachvollziehen.',
        set: makeSet('smed-l2-set', now, {
          kind: 'general',
          topic: 'Grundgewebe, Hautschichten & Wundheilung',
          intro: 'Obwohl der Mensch über 200 Zelltypen hat, lassen sich alle Organe aus nur vier Grundgeweben zusammenbauen. Und unser größtes Organ — die Haut — zeigt ihr perfektes Zusammenspiel jeden Tag direkt vor unseren Augen.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Schutzschild Haut & die 4 Bausteine des Körpers',
            role: 'Anatomie-Werkstatt',
            setting: 'Eine kleine Schnittverletzung am Finger blutet erst, rötet sich leicht und heilt innerhalb von Tagen fast spurlos zu — welche Gewebe und Hautschichten sind beteiligt?',
            goal: 'Ordne die 4 Grundgewebe zu, benenne alle 3 Hautschichten und bringe die Wundheilung in die richtige Reihenfolge.',
          },
          glossary: [
            { term: 'Epithelgewebe (Deckgewebe)', def: 'Dicht aneinanderliegende Zellschichten, die innere und äußere Oberflächen auskleiden (Haut, Darmschleimhaut) oder Drüsen bilden.' },
            { term: 'Binde- und Stützgewebe', def: 'Vielseitiges Gewebe mit viel Zwischenzellsubstanz, das Organe verbindet, polstert und stützt — dazu zählen auch Fett, Knorpel, Knochen und Blut.' },
            { term: 'Epidermis (Oberhaut)', def: 'Oberste, gefäßfreie Hautschicht aus mehrschichtigem verhornendem Plattenepithel; bildet die erste Schutzbarriere gegen Keime und Austrocknung.' },
            { term: 'Dermis (Lederhaut)', def: 'Mittlere, reißfeste Hautschicht aus Bindegewebe mit Blutgefäßen, Tastkörperchen, Schweiß- und Talgdrüsen sowie Haarwurzeln.' },
            { term: 'Subkutis (Unterhaut)', def: 'Tiefste Hautschicht aus lockerem Binde- und Fettgewebe zur Wärmeisolation, Polsterung und Energiespeicherung.' },
          ],
          bites: [
            {
              title: 'Vier Grundgewebe bauen den gesamten Körper',
              text: 'In der Gewebelehre (**Histologie**) kennt die Medizin genau **4 Grundgewebe**:\n1. **Epithelgewebe (Deck- und Drüsengewebe):** Liegt lückenlos Zelle an Zelle, schützt äußere und innere Oberflächen (Oberhaut, Magen-Darm-Schleimhaut, Atemwege) und bildet Drüsen (z. B. Schweiß-, Speichel-, Schilddrüse).\n2. **Binde- und Stützgewebe:** Besitzt viel **Zwischenzellsubstanz** (z. B. stabile Kollagenfasern) — dazu gehören lockeres und straffes Bindegewebe, **Fettgewebe**, **Knorpel**, **Knochen** und sogar **Blut** als flüssiges Gewebe!\n3. **Muskelgewebe:** Kann sich aktiv zusammenziehen (kontrahieren) und erzeugt jede Bewegung — vom Laufen bis zum Herzschlag.\n4. **Nervengewebe:** Leitet elektrische Impulse blitzschnell weiter und verarbeitet Sinnesreize, Gedanken und Befehle.',
              analogy: 'Wie beim Hausbau: Epithel ist Fassade & Innenputz, Binde-/Stützgewebe sind Mörtel, Dämmung und Stahlträger, Muskeln sind Motoren und Nerven sind die Stromleitungen.',
              takeaway: 'Jedes Organ kombiniert mehrere der 4 Grundgewebe — Epithel, Binde-/Stütz-, Muskel- und Nervengewebe.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Zu welchem der vier Grundgewebe zählen in der Medizin überraschenderweise Knorpel, Knochen, Fettgewebe und Blut?',
                options: [
                  'Epithelgewebe',
                  'Binde- und Stützgewebe',
                  'Nervengewebe',
                ],
                correct: 1,
                why: 'Genau! Alle genannten Gewebe teilen eine gemeinsame entwicklungsgeschichtliche Herkunft und besitzen viel Zwischenzellsubstanz.',
              },
            },
            {
              title: 'Die Haut (Cutis): 3 Schichten, 1,5 bis 2 m² Hochleistungs-Organ',
              text: 'Die **Haut** ist unser größtes und schwerstes Sinnes- und Schutzorgan. Von außen nach innen besteht sie aus **3 Schichten**:\n1. **Oberhaut (Epidermis):** Nur etwa 0,1 mm dünn (an Fußsohlen dicker), **ohne eigene Blutgefäße**. Unten teilen sich laufend neue Zellen und wandern in ca. **28 Tagen** nach oben, wo sie verhornen und als schützende Hornschicht Keime, UV-Licht (dank **Melanin**) und Wasserverlust abwehren.\n2. **Lederhaut (Dermis / Corium):** Reißfestes Bindegewebe aus **Kollagen- und Elastinfasern** (gibt Elastizität — Leder wird daraus gemacht!). Hier liegen **Blutkapillaren** (Wärmeregulation!), Nervenenden (Tast-, Schmerz-, Temperatursinn), Haarwurzeln sowie Schweiß- und Talgdrüsen (**Säureschutzmantel**, pH ca. 4,5–5,5).\n3. **Unterhaut (Subkutis):** Fett- und lockeres Bindegewebe als Kälte-Isolator, Stoßdämpfer und Verschiebeschicht über Muskeln und Knochen.',
              pitfall: 'Eine leichte Schürfwunde, die nur die **Oberhaut** streift, blutet kaum oder gar nicht — sobald es blutet, ist mindestens die gefäßreiche **Lederhaut (Dermis)** erreicht!',
              takeaway: 'Epidermis schützt (gefäßfrei), Dermis versorgt, fühlt und kühlt (Blutgefäße & Nerven), Subkutis polstert und isoliert (Fettgewebe).',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Blutgefäße, Nervenrezeptoren, Schweißdrüsen und reißfeste Kollagenfasern liegen vor allem in der mittleren Hautschicht, der {{1}} (Dermis).',
                answer: ['Lederhaut', 'Dermis'],
                options: ['Oberhaut', 'Lederhaut', 'Unterhaut', 'Hornschicht'],
                why: 'Die Lederhaut (Dermis) versorgt die darüberliegende gefäßfreie Oberhaut per Diffusion und beherbergt Gefäße, Nerven und Drüsen.',
              },
            },
            {
              title: 'Wundheilung in 4 Phasen: Wie sich die Haut selbst repariert',
              text: 'Wird die Haut verletzt, startet ein faszinierendes Reparaturprogramm in **4 aufeinanderfolgenden Phasen**:\n1. **Blutstillung (Hämostase, Minuten):** Gefäße ziehen sich zusammen; **Blutplättchen (Thrombozyten)** und das Klebe-Eiweiß **Fibrin** bilden einen schützenden Schorf.\n2. **Entzündungs- und Reinigungsphase (Exsudationsphase, ca. Tag 1–4):** Immunzellen (Fresszellen) wandern ein, räumen Bakterien und Zelltrümmer weg — daher die typische leichte Rötung und Wärme.\n3. **Neubildungsphase (Granulationsphase, ca. Tag 3–14):** Bindegewebszellen (**Fibroblasten**) spannen neue Kollagenfasern auf, feine Blutgefäße sprossen ein, und vom Rand her schließt neue Oberhaut die Wunde.\n4. **Umbau- und Reifungsphase (Regenerationsphase, Wochen bis Monate):** Das junge Gewebe festigt sich; bei tieferen Lederhaut-Verletzungen bleibt eine hellere, weniger elastische **Narbe** zurück.',
              analogy: 'Erst die Baustelle absperren (Blutstillung), dann Schutt wegräumen (Entzündung), neues Mauerwerk hochziehen (Granulation) und schließlich fein verputzen (Umbau).',
              takeaway: 'Eine leichte, vorübergehende Rötung in den ersten Tagen ist Teil der normalen Reinigungsphase; erst zunehmende Schwellung, Eiter oder Pochen deuten auf eine Infektion hin.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Die Entzündungsphase der Wundheilung ist grundsätzlich ein schädlicher Fehler und sollte niemals stattfinden.',
                answer: false,
                why: 'Falsch! Eine kontrollierte Entzündungs- bzw. Reinigungsphase ist unverzichtbar, damit Immunzellen Keime und abgestorbene Zellreste beseitigen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die Organe des Menschen im Überblick — jedes Organ entsteht aus der Kombination der 4 Grundgewebe.',
              diagram: {
                type: 'preset',
                title: 'Anatomie des Menschen im Überblick',
                preset: 'anatomie',
              },
            },
            {
              caption: 'Von außen nach innen: Oberhaut (Epidermis), Lederhaut (Dermis) und Unterhaut (Subkutis).',
              diagram: skinLayersDiagram,
            },
            {
              caption: 'Die vier ineinandergreifenden Phasen der physiologischen Wundheilung.',
              diagram: {
                type: 'flow',
                title: '4 Phasen der Wundheilung',
                steps: [
                  '1. Blutstillung (Thrombozyten & Fibrin)',
                  '2. Reinigungs-/Entzündungsphase (Immunzellen)',
                  '3. Neubildung (Granulation & neue Oberhaut)',
                  '4. Umbau & Reifung (Stabilisierung / Narbe)',
                ],
              },
            },
          ],
          example: {
            problem: 'Mia schürft sich beim Joggen oberflächlich das Knie auf (es nässt klar, blutet kaum) und schneidet sich eine Woche später beim Kochen tief in den Zeigefinger (es blutet deutlich und hinterlässt später eine kleine Narbe). Warum heilen beide Wunden so unterschiedlich?',
            steps: [
              'Schichttiefe der Schürfwunde bestimmen: Nur die **Oberhaut (Epidermis)** ist verletzt. Da sie keine Blutgefäße enthält, blutet sie kaum; die unteren Epidermiszellen teilen sich rasch per Mitose → narbenfreie Heilung.',
              'Schichttiefe der Schnittwunde bestimmen: Die Klinge hat die gefäßreiche **Lederhaut (Dermis)** durchtrennt — deshalb blutet es sofort und Nervenenden melden scharfen Schmerz.',
              'Reparaturmechanismus ableiten: In der Dermis müssen Fibroblasten Ersatz-Kollagenfasern (Granulationsgewebe) bilden, um die Lücke zu schließen.',
              'Langzeitfolge erklären: Dieses Ersatz-Bindegewebe ordnet sich dichter und ohne Haarwurzeln/Drüsen an — es entsteht eine sichtbare, blassere **Narbe**.',
            ],
            answer: 'Oberflächliche Epidermis-Verletzungen regenerieren narbenfrei; tiefe Dermis-Verletzungen bluten und heilen über bindegewebige Narbenbildung.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jedes Körperbeispiel dem richtigen der **4 Grundgewebe** zu.',
              groups: ['Epithelgewebe', 'Binde- & Stützgewebe', 'Muskelgewebe', 'Nervengewebe'],
              items: [
                { text: 'Äußere Oberhaut (Epidermis) und innere Darmschleimhaut', group: 0 },
                { text: 'Knochen, Gelenkknorpel, Fettpolster und Blut', group: 1 },
                { text: 'Bizeps am Oberarm und Herzmuskelwand', group: 2 },
                { text: 'Gehirn, Rückenmark und sensible Tastbahnen', group: 3 },
                { text: 'Schweiß-, Speichel- und Talgdrüsen', group: 0 },
                { text: 'Reißfeste Sehnen und Kollagenfasern der Lederhaut', group: 1 },
              ],
              hints: ['Oberflächen/Drüsen = Epithel; Stützen/Verbinden/Blut = Bindegewebe; Kontraktion = Muskel; Impulse = Nerven.'],
              explain: 'Diese vier Grundgewebe sind die universellen Bausteine aller menschlichen Organe.',
            },
            makeLabelTask(
              'Beschrifte die drei Hautschichten von außen nach innen in der Schichtgrafik.',
              skinLayersDiagram,
              [0, 1, 2],
              ['Außen schützt die Oberhaut, in der Mitte versorgt die Lederhaut, darunter polstert die Unterhaut.'],
              'Epidermis (Oberhaut), Dermis (Lederhaut) und Subkutis (Unterhaut) ergänzen sich zu einem hochwirksamen Schutzorgan.',
            ),
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Orientierung im menschlichen Bauplan: Klicke in der Anatomie-Übersicht auf das zentrale **Stoffwechsel- und Entgiftungsorgan** im rechten Oberbauch (**Leber**).',
              diagram: {
                type: 'preset',
                title: 'Organe im menschlichen Körper',
                preset: 'anatomie',
              },
              targetId: 'leber',
              hints: ['Sie liegt rechts unterhalb des Zwerchfells, gegenüber vom Magen (aus deiner Sicht links in der Silhouette).'],
              explain: 'Die Leber liegt im rechten Oberbauch direkt unter dem Zwerchfell (in der Vorderansicht des Körpers auf der linken Bildseite).',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Bringe die **4 Phasen der Wundheilung** in die richtige zeitliche Reihenfolge.',
              items: [
                'Blutstillung (Hämostase): Gefäßverengung, Blutplättchen und Fibrin schließen das Leck',
                'Reinigungs- & Entzündungsphase: Immunzellen beseitigen Keime und Zelltrümmer',
                'Neubildungsphase (Granulation): Fibroblasten bauen neues Bindegewebe und neue Oberhaut wächst nach',
                'Umbau- & Reifungsphase: Kollagenfasern festigen sich zur stabilen Haut bzw. Narbe',
              ],
              hints: ['Zuerst stoppt die Blutung, dann wird gereinigt, danach neu aufgebaut und zuletzt umgebaut.'],
              explain: 'Die vier Phasen greifen zeitlich leicht überlappend, aber immer in dieser biologischen Abfolge ineinander.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Dein Freund Tom schneidet sich beim Gemüseschneiden in den Finger (ca. 1 cm lang, blutet mäßig). Wende dein Wissen zu Hautschichten und Wundheilung sicher an! (Rein edukativ – bei tiefen/klaffenden Wunden immer ärztlich abklären.)',
              start: 'w1',
              meters: [
                { id: 'wundschutz', label: 'Wundschutz', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'fachklarheit', label: 'Fachklarheit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'w1',
                  text: 'Die Wunde blutet hellrot. Tom fragt: „Warum blutet so ein kleiner Schnitt überhaupt — und soll ich sofort Puder oder Butter draufschmieren?“',
                  choices: [
                    {
                      text: '„Die Klinge hat die gefäßreiche Lederhaut (Dermis) erreicht. Kein Puder/Butter! Erst sanft mit klarem Wasser reinigen, steril abdrücken bis die Blutstillung greift, und keimfrei verbinden.“',
                      next: 'w2_good',
                      score: 2,
                      feedback: 'Perfekt! Saubere Einordnung der Dermis und korrekte, leitlinienkonforme Basis-Wundversorgung.',
                      effects: { wundschutz: 25, fachklarheit: 25 },
                    },
                    {
                      text: '„Das ist nur die Oberhaut — schmier einfach Hausmittel-Salbe oder Mehl drauf, damit es schneller verkrustet.“',
                      next: 'w2_bad',
                      score: 0,
                      feedback: 'Die Epidermis hat keine Blutgefäße, und Mehl/Hausmittel in offenen Wunden erhöhen das Infektionsrisiko massiv!',
                      effects: { wundschutz: -25, fachklarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'w2_good',
                  text: 'Am Tag 4 schaut Tom besorgt auf seinen Finger: Die Wunde ist inzwischen deutlich stärker gerötet, pocht warm, schwillt an und es tritt gelblicher Eiter aus. Was rätst du?',
                  choices: [
                    {
                      text: '„Zunehmende Rötung, Pochen, Schwellung und Eiter an Tag 4 sind Warnzeichen für eine bakterielle Infektion — das geht über die normale Reinigungsphase hinaus und gehört zeitnah ärztlich abgeklärt!“',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Sehr sicher reagiert! Du erkennst klare Infektionszeichen und ziehst sauber die Grenze zur ärztlichen Behandlung.',
                      effects: { wundschutz: 25, fachklarheit: 25 },
                    },
                    {
                      text: '„Keine Sorge, Eiter und starkes Pochen sind an Tag 4 ganz normal — einfach abwarten.“',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Vorsicht: Eiter, zunehmende Überwärmung und pochender Schmerz sprechen für eine Wundinfektion, die ärztlich beurteilt werden muss.',
                      effects: { wundschutz: -20, fachklarheit: -15 },
                    },
                  ],
                },
                {
                  id: 'w2_bad',
                  text: 'Tom zögert: „Bist du sicher? Ich habe mal gehört, Hausmittel in Wunden sind gefährlich!“ Wie korrigierst du dich?',
                  choices: [
                    {
                      text: '„Du hast recht — sorry! Es blutet, also ist die Lederhaut verletzt. Wir spülen vorsichtig mit sauberem Wasser, drücken mit einer sterilen Kompresse ab und lassen es bei anhaltender Blutung oder Infektionszeichen ärztlich prüfen.“',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Korrektur! Saubere Wundhygiene und rechtzeitige ärztliche Abklärung stehen an erster Stelle.',
                      effects: { wundschutz: 25, fachklarheit: 20 },
                    },
                    {
                      text: '„Ach was, die Haut regelt schon alles von allein, Desinfektion oder Arzt braucht man nie.“',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Fehleinschätzung: Tiefe oder verunreinigte Wunden können sich gefährlich entzünden (auch Tetanus-Schutz prüfen!).',
                      effects: { wundschutz: -20, fachklarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Stark gelöst! Du verbindest Anatomie-Wissen (Dermis vs. Epidermis) mit einem sicheren Blick für normale Wundheilung und Infektions-Warnzeichen.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Lektion mitgenommen: Saubere Erstversorgung und frühes Erkennen von Infektionszeichen schützen die Wundheilung.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Hausmittel in offenen Wunden und Ignorieren von Infektionszeichen sind riskant — starte den Fall gern noch einmal!',
                  choices: [],
                },
              ],
              hints: ['Blutung = mindestens Lederhaut (Dermis); sterile Versorgung ohne Hausmittel; Eiter/Pochen/Schwellung = Warnzeichen für Arztbesuch.'],
              explain: 'Wer normale Heilungsphasen kennt, unterscheidet ruhige Regeneration zuverlässig von Warnzeichen einer Infektion.',
            },
          ],
        }),
      },

      /* ---------- Lektion 3 ---------- */
      {
        id: 'smed-l3',
        title: 'Skelett, Knochen & Gelenke: Kompakta, Umbau, Gelenktypen & Bandscheibe',
        goal: 'Den inneren Knochenaufbau und den lebenslangen Knochenumbau erklären, Gelenktypen an Alltagsbewegungen erkennen und die Ernährung von Knorpel und Bandscheiben verstehen.',
        set: makeSet('smed-l3-set', now, {
          kind: 'general',
          topic: 'Skelett, Knochenumbau, Gelenktypen & Knorpel',
          intro: 'Knochen wirken wie tote Kalkstangen — in Wahrheit sind sie ein hochlebendiges, stark durchblutetes Gewebe, das sich lebenslang an Belastung anpasst! Entdecke die clevere Leichtbauweise deines Skeletts und die Mechanik deiner Gelenke.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Ingenieurskunst im Körper: Warum Knochen leicht und doch extrem stabil sind',
            role: 'Biomechanik-Scout',
            setting: 'Ein Oberschenkelknochen trägt beim Joggen ein Vielfaches deines Körpergewichts — und trotzdem bleibt das ganze Skelett erstaunlich leicht.',
            goal: 'Entschlüssle Kompakta vs. Spongiosa, Osteoblasten vs. Osteoklasten, Gelenktypen und das Schwammprinzip der Bandscheibe.',
          },
          glossary: [
            { term: 'Kompakta (Rindenschicht)', def: 'Dichte, extrem feste äußere Knochenschicht, die vor allem den Schaft langer Röhrenknochen stabilisiert.' },
            { term: 'Spongiosa (Schwammknochen)', def: 'Feines, dreidimensionales Netz aus Knochenbälkchen (Trabekeln) im Inneren der Knochenenden — leicht und genau entlang der Hauptdrucklinien ausgerichtet.' },
            { term: 'Osteoblasten', def: 'Knochenaufbauende Zellen („B = Bauen“), die neue Knochenmatrix bilden und Mineralien (v. a. Calciumphosphat) einlagern.' },
            { term: 'Osteoklasten', def: 'Knochenabbauende Zellen („K = Klauen/Knacken“), die altes oder unbelastetes Knochengewebe abbauen und Calcium freisetzen.' },
            { term: 'Synovia (Gelenkschmiere)', def: 'Zähflüssige Schmier- und Nährflüssigkeit im Gelenkspalt, gebildet von der inneren Gelenkkapsel.' },
            { term: 'Bandscheibe (Discus intervertebralis)', def: 'Elastischer Stoßdämpfer zwischen zwei Wirbelkörpern aus stabilem Faserring außen und wasserreichem Gallertkern innen.' },
          ],
          bites: [
            {
              title: 'Lebendiger Leichtbau: Kompakta, Spongiosa & Knochenumbau',
              text: 'Das erwachsene menschliche Skelett besteht aus rund **206 Knochen** (Säuglinge haben über 300, von denen viele später zusammenwachsen). Außen umhüllt die gefäß- und nervenreiche **Knochenhaut (Periost)** den Knochen — sie ist extrem schmerzempfindlich, etwa bei einem Stoß ans Schienbein! Darunter liegt die harte **Rindenschicht (Kompakta)** für hohe Biegefestigkeit. Im Inneren der Knochenenden sitzt das filigrane **Bälkchenwerk (Spongiosa)**: Es spart enorm Gewicht, richtet sich exakt nach Zug- und Druckkräften aus und beherbergt das rote **Knochenmark** (Blutbildung!). Zwei Zellteams renovieren das Skelett rund um die Uhr: **Osteoblasten** bauen Knochen auf, **Osteoklasten** bauen ihn ab. Überwiegt der Abbau über Jahre, sinkt die Knochendichte (**Osteoporose**).',
              analogy: 'Wie der Eiffelturm: Außen stabile Stahlstreben (Kompakta), innen luftiges Fachwerk genau entlang der Kräfte (Spongiosa) — maximal belastbar bei minimalem Gewicht.',
              takeaway: 'Knochen sind lebendig: Mechanische Belastung (Bewegung!) spornt Osteoblasten an, während dauerhafte Ruhigstellung den Abbau durch Osteoklasten fördert.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Zellen sind im Knochengewebe für den gezielten **Aufbau** neuer Knochensubstanz zuständig?',
                options: [
                  'Osteoklasten',
                  'Osteoblasten',
                  'Erythrozyten',
                ],
                correct: 1,
                why: 'Eselsbrücke: Osteo**b**lasten **b**auen auf, Osteo**k**lasten **k**nacken/bauen ab!',
              },
            },
            {
              title: 'Echte Gelenke (Diarthrosen) & die wichtigsten Gelenktypen',
              text: 'Wo zwei Knochen beweglich aufeinandertreffen, bildet ein **echtes Gelenk** eine präzise Mechanik: **Gelenkkopf** und **Gelenkpfanne** sind von spiegelglattem **Gelenkknorpel** überzogen, getrennt durch einen engen **Gelenkspalt** voller **Gelenkschmiere (Synovia)** und dicht umschlossen von **Gelenkkapsel** und stabilisierenden **Bändern**. Je nach Form der Knochenenden entstehen charakteristische **Gelenktypen**:\n- **Kugelgelenk** (3 Achsen, frei in alle Richtungen): Schulter- und Hüftgelenk.\n- **Scharniergelenk** (1 Achse: Beugen & Strecken): Ellenbogen (Oberarm-Elle) und Fingermittelgelenke.\n- **Sattelgelenk** (2 Achsen): Daumensattelgelenk — ermöglicht unseren präzisen Greif-Oppositionsgriff!\n- **Dreh-/Zapfengelenk** (1 Achse: Rotation): zwischen 1. und 2. Halswirbel (Kopfdrehen) sowie zwischen Elle und Speiche.',
              analogy: 'Schulter = Joystick (Kugelgelenk), Fingergelenk = Türscharnier (Scharniergelenk), Daumen = Reiter im Sattel (Sattelgelenk).',
              takeaway: 'Die geometrische Form von Kopf und Pfanne bestimmt die Bewegungsfreiheit — je beweglicher ein Gelenk (Schulter), desto stärker muss Muskulatur es stabilisieren.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Das Daumengrundgelenk erlaubt Bewegungen in zwei Achsen und ist das berühmteste Beispiel für ein {{1}}.',
                answer: ['Sattelgelenk'],
                options: ['Kugelgelenk', 'Scharniergelenk', 'Sattelgelenk', 'Drehgelenk'],
                why: 'Zwei sattelförmige Flächen greifen ineinander — genau dieses Sattelgelenk macht den menschlichen Präzisionsgriff möglich!',
              },
            },
            {
              title: 'Knorpel & Bandscheibe: Warum Bewegung die einzige Nahrung ist',
              text: 'Ein erstaunliches Geheimnis der Anatomie: **Gelenkknorpel** und **Bandscheiben** besitzen beim Erwachsenen **keine eigenen Blutgefäße**! Wie bleiben sie trotzdem gesund? Durch das **Schwammprinzip (Diffusion)**: Bei Druck (z. B. beim Gehen) wird verbrauchte Flüssigkeit aus dem Knorpel bzw. dem wasserreichen **Gallertkern** der Bandscheibe herausgepresst; bei Entlastung saugt er frische Nährstoffe aus der Gelenkschmiere bzw. den Nachbarwirbeln wieder ein. Deshalb bist du morgens nach dem Aufwachen sogar rund **1–2 cm größer** als abends! Reißt der äußere **Faserring** der Bandscheibe und der Gallertkern wölbt sich gegen eine Nervenwurzel vor, entsteht ein **Bandscheibenvorfall**.',
              contrast: {
                myth: '„Wer Knie oder Rücken schonen will, sollte sich am besten gar nicht mehr bewegen.“',
                reality: 'Dauerhaftes Stillsitzen hungert Gelenkknorpel und Bandscheiben regelrecht aus — **regelmäßige, angepasste Bewegung** ist ihre einzige Nährstoffpumpe!',
                why: 'Ohne den Wechsel aus moderater Belastung und Entlastung funktioniert die Diffusion in Knorpel und Bandscheiben nicht optimal.',
              },
              takeaway: 'Knorpel und Bandscheiben leben vom Wechsel aus Be- und Entlastung: Bewegung ernährt das Gelenk.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Gelenkknorpel ist extrem stark von eigenen Blutkapillaren durchzogen und heilt deshalb nach Verletzungen besonders schnell.',
                answer: false,
                why: 'Falsch! Gelenkknorpel ist gefäßfrei, wird per Diffusion aus der Gelenkschmiere ernährt und regeneriert nach tiefen Schäden leider nur sehr schlecht.',
              },
            },
          ],
          figures: [
            {
              caption: 'Kompakta (außen, dicht) und Spongiosa (innen, leichtes Fachwerk) im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Knochenaufbau: Kompakta vs. Spongiosa',
                columns: [
                  {
                    title: 'Kompakta (Rindenschicht)',
                    items: ['Sehr dicht & massiv', 'Außenwand der Knochen (v. a. Schaft)', 'Hohe Biege- & Druckfestigkeit', 'Umhüllt von der Knochenhaut (Periost)'],
                  },
                  {
                    title: 'Spongiosa (Schwammknochen)',
                    items: ['Luftiges Bälkchennetz (Trabekel)', 'Im Inneren der Knochenenden & Wirbel', 'Ausgerichtet entlang der Kraftlinien', 'Beheimatet blutbildendes Knochenmark'],
                  },
                ],
              },
            },
            {
              caption: 'Alle Kernbestandteile eines echten Gelenks (Diarthrose) im Überblick.',
              diagram: jointCalloutDiagram,
            },
            {
              caption: 'Die vier wichtigsten Gelenktypen mit ihren Bewegungsachsen und typischen Beispielen.',
              diagram: {
                type: 'table',
                title: 'Gelenktypen im menschlichen Skelett',
                headers: ['Gelenktyp', 'Achsen', 'Bewegung', 'Beispiel'],
                rows: [
                  ['Kugelgelenk', '3 Achsen', 'Alle Richtungen & Drehen', 'Schulter, Hüfte'],
                  ['Scharniergelenk', '1 Achse', 'Beugen & Strecken', 'Ellenbogen (Elle), Finger'],
                  ['Sattelgelenk', '2 Achsen', 'Vor/Zurück & Seitwärts', 'Daumensattelgelenk'],
                  ['Drehgelenk', '1 Achse', 'Rotation um Längsachse', '1./2. Halswirbel, Unterarm'],
                ],
              },
            },
          ],
          example: {
            problem: 'Astronauten auf der Raumstation ISS verlieren ohne tägliches Spezialtraining innerhalb weniger Monate spürbar Knochendichte — ganz ähnlich wie ein Bein nach 8 Wochen Gipsverband. Erkläre den zellulären Mechanismus dahinter!',
            steps: [
              'Mechanischen Reiz prüfen: Auf der Erde wirken Schwerkraft und Muskelzug ständig auf die Knochenbälkchen (Spongiosa) und die Kompakta.',
              'Zellreaktion ableiten: Knochenzellen messen diesen Druck (Wolffsches Gesetz). Bleibt die Belastung in der Schwerelosigkeit oder im Gips aus, drosseln die **Osteoblasten** den Knochenaufbau.',
              'Gleichgewicht verschiebt sich: Die **Osteoklasten** bauen weiter ungenutzte Knochensubstanz ab, um Calcium einzusparen — die Knochendichte sinkt.',
              'Gegenmaßnahme ableiten: Gezieltes Widerstandstraining (im All mit speziellen Feder-/Vakuumgeräten, auf der Erde durch Krafttraining & zügiges Gehen) plus ausreichende Calcium-/Vitamin-D-Versorgung aktiviert die Osteoblasten wieder.',
            ],
            answer: 'Ohne mechanischen Zug/Druck überwiegen die abbauenden Osteoklasten gegenüber den aufbauenden Osteoblasten — Kraftreize kehren das Gleichgewicht um.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jedes Gelenk bzw. jede Bewegung dem passenden **Gelenktyp** zu.',
              groups: ['Kugelgelenk', 'Scharniergelenk', 'Sattelgelenk'],
              items: [
                { text: 'Schultergelenk (Arm in alle Richtungen kreisen)', group: 0 },
                { text: 'Fingermittelgelenk (nur beugen und strecken)', group: 1 },
                { text: 'Daumengrundgelenk (Präzisionsgriff mit Zeigefinger)', group: 2 },
                { text: 'Hüftgelenk (Bein nach vorn, hinten, seitlich & drehen)', group: 0 },
                { text: 'Oberes Sprunggelenk bzw. Ellenbogen-Beugung (Humerus–Ulna)', group: 1 },
              ],
              hints: ['3 Achsen = Kugel; 1 Achse (Auf/Zu) = Scharnier; Daumen-Greifen = Sattel.'],
              explain: 'Die Gelenkform bestimmt exakt, wie viele Freiheitsgrade eine Bewegung hat.',
            },
            makeLabelTask(
              'Beschrifte die vier Kernstrukturen eines echten Gelenks in der Grafik.',
              jointCalloutDiagram,
              [0, 1, 2, 3],
              ['Achte auf Knochenenden, glatte Gleitschicht, Schmierflüssigkeit und äußere Hülle.'],
              'Kopf/Pfanne, Knorpel, Gelenkschmiere und Kapsel/Bänder machen reibungsarme, geführte Bewegungen möglich.',
            ),
            {
              type: 'connect',
              afterBite: 0,
              prompt: 'Verbinde jede Struktur bzw. Zelle des Skeletts mit ihrer genauen Aufgabe.',
              nodes: [
                { id: 'osteo_b', label: 'Osteoblasten', role: 'Zelle' },
                { id: 'osteo_k', label: 'Osteoklasten', role: 'Zelle' },
                { id: 'spongiosa', label: 'Spongiosa', role: 'Knochenbau' },
                { id: 'synovia', label: 'Synovia', role: 'Gelenk' },
                { id: 'aufbau', label: 'Knochen neu aufbauen', role: 'Funktion' },
                { id: 'abbau', label: 'Alten Knochen abbauen', role: 'Funktion' },
                { id: 'leichtbau', label: 'Leichtbau-Bälkchenwerk', role: 'Funktion' },
                { id: 'naehrung', label: 'Schmiert & nährt Knorpel', role: 'Funktion' },
              ],
              edgeKinds: [{ id: 'leistet', label: 'Aufgabe', tone: 'teal' }],
              expected: [
                { from: 'osteo_b', to: 'aufbau', kind: 'leistet' },
                { from: 'osteo_k', to: 'abbau', kind: 'leistet' },
                { from: 'spongiosa', to: 'leichtbau', kind: 'leistet' },
                { from: 'synovia', to: 'naehrung', kind: 'leistet' },
              ],
              hints: ['B wie Bauen (Osteoblasten), K wie Knacken (Osteoklasten), Synovia = Gelenkschmiere.'],
              explain: 'Knochenumbau, Leichtbauweise und Gelenkschmierung greifen im Bewegungsapparat nahtlos ineinander.',
            },
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Aus ungefähr wie vielen einzelnen Knochen besteht das Skelett eines ausgewachsenen Menschen?',
              min: 100,
              max: 350,
              step: 2,
              unit: 'Knochen',
              answer: 206,
              tolerance: 15,
              hints: ['Es sind etwas mehr als 200 — bei Babys sind es über 300, bevor viele Knochen verschmelzen.'],
              explain: 'Das erwachsene menschliche Skelett umfasst typischerweise 206 Knochen (individuelle Kleinstvarianten wie zusätzliche Sesambeine ausgenommen).',
            },
            {
              type: 'spotError',
              prompt: 'Finale: Finde den fachlichen Irrtum in diesen vier Aussagen über Knochen, Knorpel und Bandscheiben.',
              steps: [
                'Die äußere Knochenhaut (Periost) ist reich an Nerven und Blutgefäßen und versorgt den Knochen von außen.',
                'Bandscheiben bestehen aus einem festen Faserring außen und einem wasserreichen Gallertkern innen.',
                'Gelenkknorpel wird über ein dichtes Netz eigener Blutgefäße ernährt und regeneriert bei Ruhigstellung am besten.',
                'Regelmäßiges Kraft- und Bewegungstraining regt Osteoblasten an und hilft, die Knochendichte stabil zu halten.',
              ],
              errorIndex: 2,
              fixes: [
                'Gelenkknorpel hat keine eigenen Blutgefäße — er wird per Diffusion aus der Gelenkschmiere ernährt und braucht dafür regelmäßige Bewegung.',
                'Bandscheiben bestehen aus massivem Kalkknochen ohne Gallertkern.',
                'Krafttraining hemmt die Osteoblasten.',
              ],
              correctFix: 0,
              hints: ['Überlege, wie der gefäßfreie Gelenkknorpel an seine Nährstoffe kommt!'],
              explain: 'Gerade weil Knorpel keine Blutgefäße hat, bleibt er nur durch das Schwammprinzip (Bewegung!) gut versorgt.',
            },
          ],
        }),
      },

      /* ---------- Lektion 4 ---------- */
      {
        id: 'smed-l4',
        title: 'Muskulatur & Kontraktion: Muskeltypen, Aktin-Myosin, ATP & Muskelkater',
        goal: 'Skelett-, Herz- und glatte Muskulatur sicher abgrenzen, die Aktin-Myosin-Gleitfilamenttheorie samt ATP-Rolle erklären und moderne Fakten zu Muskelkater anwenden.',
        set: makeSet('smed-l4-set', now, {
          kind: 'general',
          topic: 'Muskulatur, Gleitfilamenttheorie, ATP & Muskelkater',
          intro: 'Ob du nach einer Tasse greifst, dein Herz schlägt oder dein Darm Nahrung weiterbewegt — dahinter stecken über 600 Muskeln und ein faszinierender molekularer Ruder-Mechanismus aus Aktin, Myosin und ATP.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Spurensuche im Sarkomer: Wie entsteht Muskelkraft wirklich?',
            role: 'Physiologie-Detektiv:in',
            setting: 'Zwei hartnäckige Rätsel aus dem Alltag: Warum macht fehlendes ATP Muskeln nach dem Tod steif statt schlaff — und warum schmerzt Muskelkater erst am nächsten Tag?',
            goal: 'Unterscheide die 3 Muskeltypen, ordne den Querbrückenzyklus korrekt und kläre den Muskelkater-Mythos auf.',
          },
          glossary: [
            { term: 'Sarkomer', def: 'Kleinste funktionelle Einheit einer Muskelfaser (zwischen zwei Z-Scheiben), in der Aktin- und Myosinfilamente ineinandergreifen.' },
            { term: 'Aktin & Myosin', def: 'Die zwei wichtigsten Muskel-Eiweißfäden: Dünnes Aktin gleitet zwischen dickem Myosin nach innen, angetrieben von beweglichen Myosinköpfchen.' },
            { term: 'Gleitfilamenttheorie', def: 'Erklärung der Muskelverkürzung: Die Eiweißfäden selbst werden nicht kürzer, sondern gleiten teleskopartig übereinander.' },
            { term: 'Agonist & Antagonist', def: 'Spieler und Gegenspieler (z. B. Bizeps beugt den Arm, Trizeps streckt ihn), weil Muskeln immer nur ziehen, niemals aktiv drücken können.' },
            { term: 'Muskelkater', def: 'Verzögerter Muskelschmerz (24–72 h nach ungewohnter, v. a. abbremsender Belastung) durch feinste Mikrorisse an den Z-Scheiben der Sarkomere und nachfolgende Reparaturentzündung.' },
          ],
          bites: [
            {
              title: 'Drei Muskelarten für drei völlig verschiedene Jobs',
              text: 'Unser Körper nutzt genau **3 Typen von Muskelgewebe**:\n1. **Skelettmuskulatur:** Im Mikroskop **quergestreift**, **willkürlich** (bewusst) über das somatische Nervensystem steuerbar, sehr kraftvoll und schnell — aber sie ermüdet bei Dauerarbeit (z. B. Bizeps, Oberschenkel, Zwerchfell).\n2. **Herzmuskulatur (Myokard):** Ebenfalls **quergestreift** für starke Pumpleistung, arbeitet aber **unwillkürlich** (autonomes Reizleitungssystem!), vernetzt über elektrische Brücken (Glanzstreifen) und **ermüdet ein Leben lang nicht**.\n3. **Glatte Muskulatur:** **Nicht** quergestreift, **unwillkürlich** (vegetatives Nervensystem), arbeitet langsam, aber extrem ausdauernd und energiesparend — sie kleidet **Blutgefäße**, **Magen-Darm-Trakt**, **Bronchien** und **Harnblase** aus.',
              analogy: 'Skelettmuskel = Sprinter (bewusst & explosiv), Herzmuskel = unermüdlicher Marathon-Taktgeber, glatter Muskel = leiser Autopilot im Hintergrund.',
              takeaway: 'Nur die Skelettmuskulatur steuern wir bewusst; Herz- und glatte Muskulatur laufen lebensrettend unwillkürlich im Hintergrund.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Kombination trifft exakt auf die **Herzmuskulatur** zu?',
                options: [
                  'Glatt und willkürlich steuerbar',
                  'Quergestreift und unwillkürlich arbeitend',
                  'Quergestreift und bewusst an- und abschaltbar',
                ],
                correct: 1,
                why: 'Genau! Die Herzmuskulatur vereint die enorme Kraft der Querstreifung mit dem unwillkürlichen, unermüdlichen Dauerbetrieb.',
              },
            },
            {
              title: 'Gleitfilamenttheorie & die überraschende Doppelrolle von ATP',
              text: 'Wie verkürzt sich ein Muskel? Nicht indem Eiweißfäden schrumpfen, sondern indem sie übereinander **gleiten** (**Gleitfilamenttheorie**)! In jeder kleinsten Einheit (**Sarkomer**) liegen dünne **Aktinfilamente** und dicke **Myosinfilamente** parallel:\n1. Ein Nervenimpuls löst in der Muskelzelle die Freisetzung von **Calcium-Ionen ($Ca^{2+}$)** aus — erst dadurch werden die Andockstellen am Aktin freigegeben.\n2. Das vorgespannte **Myosinköpfchen** dockt an Aktin an (**Querbrücke**) und kippt ab (**Kraftschlag**): Das Aktin rutscht zur Sarkomermitte — der Muskel verkürzt sich!\n3. **Entscheidender Trick:** Erst wenn ein **neues ATP-Molekül** an das Myosinköpfchen bindet, **löst** sich die Verbindung wieder (Weichmacherwirkung von ATP), und durch Spaltung von ATP wird das Köpfchen erneut gespannt!',
              analogy: 'Wie ein Team beim Tauziehen: $Ca^{2+}$ gibt das Startkommando, die Hände (Myosinköpfchen) greifen das Seil (Aktin) und ziehen es Stück für Stück heran — und ATP liefert die Energie, um wieder loszulassen und neu nachzugreifen!',
              takeaway: 'Ohne $Ca^{2+}$ kein Andocken, ohne ATP kein Lösen und kein erneutes Spannen — die Filamente gleiten, statt zu schrumpfen.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Bei der Muskelkontraktion ziehen sich die einzelnen Aktin- und Myosin-Eiweißfäden wie Gummibänder in sich selbst zusammen und werden kürzer.',
                answer: false,
                why: 'Falsch! Nach der Gleitfilamenttheorie behalten Aktin und Myosin ihre eigene Länge und gleiten teleskopartig ineinander.',
              },
            },
            {
              title: 'Gegenspieler-Prinzip & die Wahrheit über Muskelkater',
              text: 'Weil ein Muskel sich nur zusammenziehen (ziehen), aber niemals aktiv auseinanderdrücken kann, arbeiten Skelettmuskeln in **Paaren**: Während der **Agonist** (Spieler, z. B. **Bizeps** beim Armbeugen) anspannt, entspannt sich sein **Antagonist** (Gegenspieler, z. B. **Trizeps**) — beim Strecken tauschen beide die Rollen! Und was steckt hinter **Muskelkater**? Lange Zeit gab man der „Milchsäure“ (Laktat) die Schuld. Heute weiß man: Laktat wird binnen kurzer Zeit nach dem Sport abgebaut, Muskelkater tritt aber erst **24 bis 48 Stunden später** auf! Ursache sind **winzige Mikrorisse** in den Z-Scheiben der Sarkomere (besonders bei ungewohnten **exzentrischen** Bremsbewegungen wie Bergablaufen). Durch die folgende milde **Reparaturentzündung** schwillt das Gewebe leicht an und schmerzt — danach heilt der Muskel gestärkt ab.',
              contrast: {
                myth: '„Muskelkater entsteht durch Übersäuerung mit Milchsäure (Laktat) und man sollte ihn mit brutalem Dehnen oder Vollgas-Training ‚wegtrainieren‘.“',
                reality: 'Muskelkater sind **Mikroverletzungen der Sarkomere** mit leichter Entzündung! Sanfte Bewegung (Wärme, lockeres Gehen) fördert die Durchblutung, während hartes Weiterbelasten oder starkes Dehnen die feinen Risse vergrößert.',
                why: 'Laktat ist nach etwa 30–60 Minuten weitgehend abgebaut — es kann den Schmerz zwei Tage später gar nicht auslösen.',
              },
              takeaway: 'Muskeln können nur ziehen (Agonist/Antagonist), und Muskelkater sind heilende Mikrorisse statt Milchsäure.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Welche Bewegung löst erfahrungsgemäß am ehesten Muskelkater (Mikrorisse in den Sarkomeren) aus?',
                options: [
                  'Ungewohnte abbremsende (exzentrische) Belastung, z. B. langes Bergablaufen',
                  'Ruhiges Liegen im warmen Bad',
                  'Kurzes tiefes Ein- und Ausatmen',
                ],
                correct: 0,
                why: 'Genau! Beim exzentrischen Bremsen (Muskel spannt an, während er gleichzeitig gedehnt wird) wirken die höchsten Zugkräfte auf die Z-Scheiben.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die drei Muskelgewebe-Typen des Menschen im strukturierten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Skelett-, Herz- & Glatte Muskulatur',
                columns: [
                  {
                    title: 'Skelettmuskulatur',
                    items: ['Quergestreift', 'Willkürlich (bewusst)', 'Schnell & sehr kräftig', 'Ermüdbar (z. B. Bizeps)'],
                  },
                  {
                    title: 'Herzmuskulatur',
                    items: ['Quergestreift & verzweigt', 'Unwillkürlich (autonom)', 'Rhythmischer Dauerbetrieb', 'Ermüdet lebenslang nicht'],
                  },
                  {
                    title: 'Glatte Muskulatur',
                    items: ['Nicht quergestreift', 'Unwillkürlich (vegetativ)', 'Langsam & sparsam', 'Darm, Gefäße, Bronchien'],
                  },
                ],
              },
            },
            {
              caption: 'Der Aktin-Myosin-Querbrückenzyklus Schritt für Schritt.',
              diagram: {
                type: 'flow',
                title: 'Ablauf der Muskelkontraktion (Gleitfilamenttheorie)',
                steps: [
                  '1. Nervenimpuls erreicht Muskelfaser',
                  '2. Ca²⁺-Ionen werden freigesetzt',
                  '3. Myosinköpfchen dockt an Aktin an',
                  '4. Kraftschlag: Aktin gleitet nach innen',
                  '5. Neues ATP löst Myosin & spannt es neu',
                ],
              },
            },
            {
              caption: 'Das Agonist-Antagonist-Zusammenspiel am Oberarm: Ziehen in beide Richtungen durch ein Muskelpaar.',
              diagram: {
                type: 'compare',
                title: 'Spieler (Agonist) & Gegenspieler (Antagonist)',
                columns: [
                  {
                    title: 'Arm beugen',
                    items: ['Bizeps = Agonist (zieht an)', 'Trizeps = Antagonist (entspannt)', 'Unterarm bewegt sich zur Schulter'],
                  },
                  {
                    title: 'Arm strecken',
                    items: ['Trizeps = Agonist (zieht an)', 'Bizeps = Antagonist (entspannt)', 'Unterarm streckt sich wieder'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Einige Stunden nach dem Tod setzt bei Lebewesen die sogenannte **Totenstarre (Rigor mortis)** ein: Alle Skelettmuskeln werden bretthart, obwohl kein Nervenimpuls mehr ankommt. Wie erklärt die Gleitfilamenttheorie dieses Phänomen?',
            steps: [
              'Energieversorgung prüfen: Nach dem Kreislaufstillstand liefern die Mitochondrien kein neues **ATP** mehr.',
              'Calcium-Verteilung prüfen: Ohne ATP-betriebene Pumpen strömt $Ca^{2+}$ passiv aus den Speichern in die Muskelzelle — Myosinköpfchen und Aktin rasten fest ineinander ein.',
              'Weichmacherfunktion von ATP anwenden: Zum **Lösen** der Aktin-Myosin-Querbrücke bräuchte jedes Myosinköpfchen zwingend ein frisches **ATP-Molekül**.',
              'Folge ableiten: Da kein ATP mehr vorhanden ist, bleiben Millionen Querbrücken dauerhaft verhakt — der Muskel erstarrt (erst nach 1–2 Tagen löst sich die Starre durch natürlichen Eiweißzerfall).',
            ],
            answer: 'ATP wird nicht nur zum Spannen, sondern zwingend auch zum **Lösen** der Myosinköpfchen vom Aktin benötigt — fehlt ATP, verhaken die Filamente zur Totenstarre.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Eigenschaft bzw. jedes Organ der richtigen **Muskelart** zu.',
              groups: ['Skelettmuskulatur', 'Herzmuskulatur', 'Glatte Muskulatur'],
              items: [
                { text: 'Willkürlich steuerbar, quergestreift, z. B. Oberschenkelmuskel', group: 0 },
                { text: 'Quergestreift, unwillkürlich, über Glanzstreifen elektrisch vernetzt', group: 1 },
                { text: 'Nicht quergestreift, verengt und weitet unwillkürlich Blutgefäße', group: 2 },
                { text: 'Ermüdet bei intensiver Arbeit, arbeitet oft im Agonist-Antagonist-Paar', group: 0 },
                { text: 'Schiebt Speisebrei unbewusst und ausdauernd durch Magen und Darm', group: 2 },
                { text: 'Schlägt autonom ~100.000-mal täglich ohne Ermüdungspause', group: 1 },
              ],
              hints: ['Bewusst = Skelett; quergestreift + unwillkürlich = Herz; Gefäße/Darm + nicht quergestreift = glatt.'],
              explain: 'Jede der drei Muskelarten ist exakt auf ihre Belastung und Steuerung optimiert.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die Schritte einer einzelnen **Muskelkontraktion** im Sarkomer in die richtige Reihenfolge.',
              items: [
                'Ein elektrischer Nervenimpuls erreicht die Muskelfaser',
                'Calcium-Ionen (Ca²⁺) strömen aus und geben die Bindungsstellen am Aktin frei',
                'Das vorgespannte Myosinköpfchen dockt am Aktin an (Querbrücke)',
                'Beim Kraftschlag kippt das Myosinköpfchen ab und zieht das Aktin nach innen',
                'Ein neues ATP-Molekül bindet am Myosin und löst die Querbrücke wieder',
              ],
              hints: ['Erst Signal, dann Ca²⁺, dann Andocken, dann Ziehen, zuletzt Lösen per ATP.'],
              explain: 'Dieser Zyklus läuft bei einer kräftigen Bewegung hunderte Male pro Sekunde asynchron über Millionen Myosinköpfchen ab.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              prompt: 'Vervollständige den Merksatz zur Gleitfilamenttheorie.',
              text: 'In der kleinsten Muskeleinheit, dem {{1}}, gleiten dünne {{2}}-Filamente zwischen dicken {{3}}-Filamenten nach innen. Für Kraftschlag und Wiederlösen der Bindung ist die Energiewährung {{4}} unverzichtbar.',
              gaps: [['Sarkomer'], ['Aktin'], ['Myosin'], ['ATP']],
              distractors: ['Kollagen', 'Fibrin'],
              hints: ['1: Einheit zwischen zwei Z-Scheiben; 2: dünner Faden; 3: dicker Faden mit Köpfchen; 4: Zellenergie.'],
              explain: 'Sarkomer, Aktin, Myosin und ATP bilden zusammen den molekularen Motor der Muskelbewegung.',
            },
            {
              type: 'multi',
              afterBite: 2,
              prompt: 'Welche Aussagen über Muskelarbeit und Muskelkater sind wissenschaftlich korrekt?',
              options: [
                'Muskeln können sich nur aktiv zusammenziehen (ziehen), weshalb für Gegenbewegungen ein Antagonist nötig ist.',
                'Muskelkater entsteht durch feinste Mikrorisse in den Sarkomeren (Z-Scheiben) und die anschließende Reparaturentzündung.',
                'Ungewohnte exzentrische Bremsbewegungen (z. B. Bergablaufen) lösen besonders häufig Muskelkater aus.',
                'Muskelkater wird direkt durch Milchsäure (Laktat) verursacht, die tagelang im Muskel stecken bleibt.',
              ],
              correct: [0, 1, 2],
              hints: ['Drei Aussagen stimmen; prüfe den alten Mythos rund um Milchsäure und Muskelkater!'],
              explain: 'Laktat baut der Körper zügig ab — der zeitverzögerte Muskelkater beruht auf mikroskopischen Strukturschäden und deren Heilung.',
            },
            {
              type: 'calc',
              problem: 'Finale: Warum ist das Energieträger-Molekül **ATP** beim Muskel nicht nur für das Anspannen, sondern auch für das **Entspannen** unverzichtbar?',
              answer: {
                type: 'choice',
                value: 'Erst die Bindung eines neuen ATP-Moleküls löst das Myosinköpfchen wieder vom Aktin — fehlt ATP, bleiben beide verhakt (Totenstarre).',
                options: [
                  'Erst die Bindung eines neuen ATP-Moleküls löst das Myosinköpfchen wieder vom Aktin — fehlt ATP, bleiben beide verhakt (Totenstarre).',
                  'ATP baut die Aktinfilamente nach jeder Kontraktion komplett ab.',
                  'Ohne ATP löst sich der Muskel sofort schlaff auf, weil Myosin zerfällt.',
                  'ATP wird ausschließlich in glatten Muskeln gebraucht, nicht in Skelettmuskeln.',
                ],
              },
              hints: ['Denke an die „Weichmacherwirkung“ von ATP und an die Totenstarre!'],
              steps: [
                'Nach dem Kraftschlag klebt das Myosinköpfchen fest am Aktin.',
                'Erst ein frisches ATP-Molekül hebt diese feste Bindung wieder auf.',
                'Deshalb führt vollständiger ATP-Mangel nach dem Tod zur Muskelstarre statt zu schlaffer Entspannung.',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('smed-st1-test', now, {
      kind: 'general',
      topic: 'Stufentest 1: Zelle, Gewebe & Bewegungsapparat',
      intro: 'Prüfe dein Fundament aus Stufe 1: Zellorganellen & Teilung, Grundgewebe & Haut, Knochen & Gelenke sowie Muskelkontraktion.',
      labs: [],
      tasks: [
        {
          type: 'hotspot',
          prompt: 'Klicke in der Zelle auf die Steuerzentrale mit der **DNA** (**Zellkern**).',
          diagram: {
            type: 'preset',
            title: 'Zellbauplan – Prüfe dein Wissen',
            preset: 'zelle',
          },
          targetId: 'kern',
          hints: ['Das große runde Archiv in der Mitte der Zelle.'],
          explain: 'Der Zellkern (Nucleus) speichert und schützt die DNA der Körperzelle.',
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Aussage der passenden Struktur aus Stufe 1 zu.',
          groups: ['Mitose', 'Meiose', 'Knochenumbau & Knorpel'],
          items: [
            { text: 'Erzeugt 2 identische diploide Tochterzellen (46 Chromosomen) für Wundheilung', group: 0 },
            { text: 'Halbiert die Chromosomenzahl auf 23 zur Bildung von Ei- und Samenzellen', group: 1 },
            { text: 'Osteoblasten bauen auf, Osteoklasten ab; Gelenkknorpel ernährt sich per Diffusion', group: 2 },
            { text: 'Läuft in 2 Teilungsschritten ab und mischt Erbanlagen neu', group: 1 },
          ],
          hints: ['Körperreparatur = Mitose; Keimzellen = Meiose; Osteoblasten/Knorpel = Skelett.'],
        },
        {
          type: 'order',
          prompt: 'Bringe die Schichten der Haut (Cutis) von **außen nach innen** und direkt darunter die **Skelettmuskulatur** in die richtige Reihenfolge.',
          items: [
            'Oberhaut (Epidermis – gefäßfrei, verhornte Schutzbarriere)',
            'Lederhaut (Dermis – Blutgefäße, Nerven, Kollagen & Drüsen)',
            'Unterhaut (Subkutis – Fett- und lockeres Bindegewebe als Polster)',
            'Darunterliegende Skelettmuskulatur (willkürlich, quergestreift)',
          ],
          hints: ['Von der Körperoberfläche schrittweise in die Tiefe: Epi → Dermis → Subkutis → Muskel.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde die fachlich falsche Aussage über Bewegungsapparat und Muskulatur.',
          steps: [
            'Das Daumensattelgelenk ist ein zweiachsiges Sattelgelenk, während Schulter und Hüfte dreiachsige Kugelgelenke sind.',
            'Bei der Muskelkontraktion gleiten Aktin- und Myosinfilamente mithilfe von Ca²⁺ und ATP ineinander.',
            'Muskelkater entsteht durch Milchsäure, die zwei Tage lang im Muskel kristallisiert und ihn übersäuert.',
            'Herzmuskulatur ist quergestreift wie Skelettmuskulatur, arbeitet aber unwillkürlich und ermüdet nicht.',
          ],
          errorIndex: 2,
          fixes: [
            'Muskelkater entsteht durch winzige Mikrorisse an den Z-Scheiben der Sarkomere und die nachfolgende Reparaturentzündung, nicht durch Milchsäure.',
            'Schulter- und Hüftgelenk sind einachsige Scharniergelenke.',
            'Herzmuskulatur ist glatt und willkürlich steuerbar.',
          ],
          correctFix: 0,
          hints: ['Prüfe den populären Mythos zur Ursache von Muskelkater!'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei medizinischen Kernbegriffe aus Stufe 1.',
          text: 'Die dichte äußere Knochenschicht heißt {{1}}, die schmierende Gelenkflüssigkeit heißt {{2}}, und die kleinste kontraktile Muskeleinheit mit Aktin und Myosin ist das {{3}}.',
          gaps: [['Kompakta'], ['Synovia', 'Gelenkschmiere'], ['Sarkomer']],
          distractors: ['Epidermis', 'Meiose'],
          hints: ['1: Gegensatz zur Spongiosa; 2: Fachwort für Gelenkschmiere; 3: liegt zwischen zwei Z-Scheiben.'],
        },
      ],
    }),
    project: {
      title: 'Stufen-Projekt 1: Anatomie-Steckbrief einer Alltagsbewegung (Treppensteigen)',
      brief: 'Erkläre eine alltägliche Bewegung — eine Etage Treppensteigen — von der mikroskopischen Zelle bis zum gesamten Bewegungsapparat. Nutze dabei alle Kernkonzepte aus Stufe 1 in klarem Deutsch plus korrekten Fachbegriffen.',
      steps: [
        'Zell-Ebene: Welche Zellorganelle liefert die nötige Energie (ATP) in den Oberschenkelmuskelzellen und warum ist sie dort besonders zahlreich?',
        'Gewebe & Haut: Nenne mindestens 3 der 4 Grundgewebe, die beim Treppensteigen zusammenarbeiten, und erkläre kurz, wie die Lederhaut (Dermis) bei Wärmeentwicklung hilft.',
        'Skelett & Gelenke: Benenne je ein beteiligtes Kugelgelenk (Hüfte) und Scharnier-ähnliches Gelenk (Knie/Sprunggelenk), erkläre die Aufgabe von Gelenkknorpel & Synovia sowie den langfristigen Effekt auf Osteoblasten.',
        'Muskulatur & Kontraktion: Beschreibe in 3–4 Sätzen die Aktin-Myosin-Gleitfilamenttheorie (Ca²⁺ & ATP), das Agonist-Antagonist-Prinzip am Bein und warum ungewohntes Bergablaufen eher Muskelkater auslöst als langsames Treppensteigen.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Verknüpfung von Mitochondrien & ATP-Bedarf auf Zellebene', points: 2 },
        { criterion: 'Mindestens 3 Grundgewebe + Rolle der Haut/Dermis (Thermoregulation) richtig erklärt', points: 2 },
        { criterion: 'Gelenktypen, Knorpel/Synovia (Schwammprinzip) & Osteoblasten-Reiz sauber dargestellt', points: 3 },
        { criterion: 'Gleitfilamenttheorie (Aktin, Myosin, Ca²⁺, ATP), Gegenspieler & Muskelkater-Ursache fachlich präzise', points: 3 },
      ],
      solution:
        'Muster-Steckbrief „Treppensteigen“:\n1. Zellebene: In den Skelettmuskelzellen der Beine arbeiten sehr viele Mitochondrien, weil jede Muskelkontraktion laufend ATP als Energiewährung verbraucht.\n2. Grundgewebe & Haut: Nervengewebe sendet den Bewegungsbefehl, Muskelgewebe zieht die Knochen, Binde-/Stützgewebe (Knochen, Sehnen, Knorpel, Blut) überträgt die Kraft und liefert Nährstoffe. Bei Wärme weiten sich die Blutgefäße in der Lederhaut (Dermis) und Schweißdrüsen kühlen über die Oberhaut (Epidermis).\n3. Skelett & Gelenke: Das Hüftgelenk arbeitet als dreiachsiges Kugelgelenk, das obere Sprunggelenk als Scharniergelenk. Beim Be- und Entlasten drückt und saugt der gefäßfreie Gelenkknorpel Gelenkschmiere (Synovia) nach dem Schwammprinzip ein. Die regelmäßige Druckbelastung regt Osteoblasten an, die Knochendichte (Kompakta & Spongiosa) zu erhalten.\n4. Muskulatur: Der Nervenimpuls setzt Ca²⁺ frei; Myosinköpfchen docken an Aktin an und ziehen es im Sarkomer nach innen, neues ATP löst die Bindung wieder. Beim Kniestrecken arbeitet der vordere Oberschenkelmuskel (Agonist) gegen den entspannten hinteren (Antagonist). Ungewohntes Bergablaufen bremst exzentrisch ab und erzeugt deshalb eher feine Z-Scheiben-Mikrorisse (Muskelkater) als konzentrisches Treppensteigen.',
    },
  };

  /* ============================================================================
     STUFE 2: HERZ, KREISLAUF & ATMUNG
     ============================================================================ */

  const s2: Stage = {
    id: 'smed-st2',
    name: 'Stufe 2: Herz, Kreislauf & Atmung',
    goal: 'Den Aufbau des Herzens, das EKG und das Herzzeitvolumen sicher verstehen, großen und kleinen Kreislauf samt Blutdruck und Blutbestandteilen einordnen sowie Atemmechanik, Gasaustausch und Säure-Basen-Balance durchdringen.',
    sheet: `# Medizin, Anatomie & Gesundheit Stufe 2 – Spickzettel

- **Das Herz als Doppelpumpe:** Durch die **Herzscheidewand (Septum)** in zwei Hälften getrennt — **rechts** ($O_2$-armes Blut → Lunge), **links** ($O_2$-reiches Blut → Körper; Muskelwand der linken Kammer ca. 3× dicker wegen hohem Druck!).
- **4 Herzklappen (Rückschlagventile):**
  - **Segelklappen** (zwischen Vorhof & Kammer): **Trikuspidalklappe** (rechts) & **Mitralklappe** (links). Ihr Schluss erzeugt den **1. Herzton** (Beginn der **Systole** = Auswurf).
  - **Taschenklappen** (Kammerausgang): **Pulmonalklappe** (zur Lungenarterie) & **Aortenklappe** (zur Aorta). Ihr Schluss erzeugt den **2. Herzton** (Beginn der **Diastole** = Füllung).
  - **Herzkranzgefäße (Koronararterien):** Versorgen den Herzmuskel selbst mit $O_2$ — vor allem während der **Diastole**, wenn der Muskel entspannt ist!
- **Erregungsleitung & EKG:** **Sinusknoten** (primärer Schrittmacher, ~60–80/min) → **AV-Knoten** (bremst kurz ab, damit sich die Kammern füllen!) → **His-Bündel** → **Tawara-Schenkel** → **Purkinje-Fasern**.
  - **P-Welle:** Vorhoferregung · **QRS-Komplex:** Kammererregung · **T-Welle:** Erregungsrückbildung der Kammern.
  - **Herzzeitvolumen:** $HZV = HF \\cdot SV$ (Ruhe: ca. $70\\,/\\text{min} \\times 70\\,\\text{ml} \\approx 5\\,\\text{L/min}$; bei Sport bis $> 20\\,\\text{L/min}$).
- **Kreislauf, Gefäße & Blut:**
  - **Arterien** führen *immer vom Herzen weg* (Aorta = $O_2$-reich; Lungenarterie = $O_2$-arm!), **Venen** *immer zum Herzen hin* (mit **Venenklappen** & Muskelpumpe), **Kapillaren** sind die hauchdünnen Austauschgefäße.
  - **Blutdruck:** Systolisch / Diastolisch (Optimal ca. $120/80\\,\\text{mmHg}$). Mittlerer arterieller Druck: $MAP \\approx DBP + \\frac{1}{3}(SBP - DBP)$.
  - **Blutbestandteile:** ~55 % **Blutplasma** (Wasser, Proteine, Elektrolyte), ~44 % **rote Blutkörperchen (Erythrozyten)** ($O_2$-Transport via **Hämoglobin**), ~1 % **weiße Blutkörperchen (Leukozyten)** (Immunabwehr) & **Blutplättchen (Thrombozyten)** (Blutgerinnung).
- **Lunge, Atmung & Säure-Basen:** Das **Zwerchfell (Diaphragma)** zieht sich beim Einatmen flach nach unten → **Unterdruck** im Brustkorb dehnt die Lunge passiv aus. In ~300 Mio. **Lungenbläschen (Alveolen, ~100 m²)** diffundiert $O_2$ ins Blut und $CO_2$ hinaus. **Atmung regelt den Blut-pH (~7,40):** Zu viel $CO_2$ macht das Blut saurer (Azidose), starkes Abatmen bei Hyperventilation macht es alkalischer (Alkalose).`,
    lessons: [
      /* ---------- Lektion 5 ---------- */
      {
        id: 'smed-l5',
        title: 'Anatomie des Herzens & Klappen: 4 Kammern, Systole, Diastole & Koronararterien',
        goal: 'Die vier Herzräume und vier Herzklappen sicher benennen, Systole und Diastole samt Herztönen unterscheiden und die lebenswichtige Rolle der Herzkranzgefäße verstehen.',
        set: makeSet('smed-l5-set', now, {
          kind: 'general',
          topic: 'Herzanatomie, Herzklappen, Systole, Diastole & Koronararterien',
          intro: 'Etwa so groß wie deine eigene Faust, rund 300 Gramm leicht und doch die zuverlässigste Pumpe der Natur: Dein Herz schlägt rund 100.000-mal am Tag. Hier schaust du direkt in seine vier Kammern und Ventile hinein.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Blick in die Doppelpumpe: Warum Blut niemals rückwärts fließt',
            role: 'Kardiologie-Entdecker:in',
            setting: 'Beim Abhören mit dem Stethoskop hörst du ein rhythmisches „Bumm-Takk, Bumm-Takk“ — woher kommen genau diese beiden Herztöne?',
            goal: 'Ordne die vier Kammern und vier Klappen zu und verknüpfe Systole, Diastole und Herzkranzgefäße zu einem stimmigen Pumpzyklus.',
          },
          hook: {
            title: 'Erst tippen: Warum ist die linke Herzkammerwand dreimal dicker als die rechte?',
            text: 'Wenn man ein Herz im Querschnitt betrachtet, fällt sofort ein massiver Unterschied auf: Die Muskelwand der **linken Herzkammer** ist rund **12–15 mm** dick, die der **rechten** nur etwa **4 mm**. Woran liegt das?',
            analogy: 'Eine Gartenpumpe, die Wasser nur ins Nachbarbeet hebt, braucht einen kleinen Motor — eine Pumpe für das gesamte Hochhaus einen viel stärkeren!',
            check: {
              type: 'choice',
              q: 'Warum besitzt die linke Herzkammer eine deutlich dickere Muskelschicht als die rechte Herzkammer?',
              options: [
                'Weil die linke Kammer das Blut gegen hohen Widerstand durch den gesamten Körper (vom Kopf bis zu den Zehen) pumpen muss',
                'Weil die linke Kammer doppelt so viel Blut pro Schlag auswirft wie die rechte',
                'Weil in der linken Kammer nur sauerstoffarmes Blut fließt',
              ],
              correct: 0,
              why: 'Genau! Beide Kammern werfen pro Schlag exakt dasselbe Volumen (~70 ml) aus — aber die linke Kammer erzeugt dafür rund fünfmal mehr Druck (~120 mmHg statt ~25 mmHg)!',
            },
          },
          glossary: [
            { term: 'Vorhof (Atrium) & Kammer (Ventrikel)', def: 'Jede Herzhälfte besteht aus einem oberen Sammelraum (Vorhof) und einer kräftigen unteren Pumpkammer (Ventrikel).' },
            { term: 'Herzscheidewand (Septum)', def: 'Muskulöse Trennwand zwischen rechter und linker Herzhälfte, die verhindert, dass sauerstoffarmes und sauerstoffreiches Blut sich mischen.' },
            { term: 'Segelklappen (AV-Klappen)', def: 'Rückschlagventile zwischen Vorhöfen und Kammern: rechts Trikuspidalklappe (3 Segel), links Mitralklappe (2 Segel).' },
            { term: 'Taschenklappen', def: 'Halbmondförmige Ventile an den Kammerausgängen zu den großen Schlagadern: Pulmonalklappe (Lungenarterie) und Aortenklappe (Aorta).' },
            { term: 'Systole & Diastole', def: 'Systole = Anspannungs- und Auswurfphase der Herzkammern; Diastole = Entspannungs- und Füllungsphase.' },
            { term: 'Herzkranzgefäße (Koronararterien)', def: 'Arterien, die kranzförmig außen über das Herz laufen und den Herzmuskel selbst mit Sauerstoff und Nährstoffen versorgen.' },
          ],
          bites: [
            {
              title: 'Vier Räume, zwei getrennte Pumpen: Rechte & linke Herzhälfte',
              text: 'Das Herz liegt leicht links der Mitte im Brustkorb und arbeitet als **Synchron-Doppelpumpe**, streng getrennt durch die **Herzscheidewand (Septum)**:\n- **Rechte Herzhälfte ($O_2$-arm):** Der **rechte Vorhof** sammelt verbrauchtes Blut aus oberer und unterer Hohlvene; die **rechte Kammer** pumpt es mit sanftem Druck (~25 mmHg) in die nahegelegene **Lunge**.\n- **Linke Herzhälfte ($O_2$-reich):** Der **linke Vorhof** empfängt frisch mit Sauerstoff beladenes Blut aus den Lungenvenen; die muskelstarke **linke Kammer** wirft es mit rund **120 mmHg** in die Hauptschlagader (**Aorta**) für den gesamten Körper aus.',
              analogy: 'Zwei synchron arbeitende Pumpen in einem Gehäuse: rechts die „Lungen-Shuttle-Pumpe“, links die „Hochdruck-Körperpumpe“.',
              takeaway: 'Rechts fließt $O_2$-armes Blut zur Lunge, links $O_2$-reiches Blut in den Körper — das Septum hält beide Seiten strikt getrennt.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Aus welchem Herzraum wird das sauerstoffreiche Blut in die Hauptschlagader (Aorta) ausgeworfen?',
                options: [
                  'Aus dem rechten Vorhof',
                  'Aus der rechten Herzkammer',
                  'Aus der linken Herzkammer',
                ],
                correct: 2,
                why: 'Richtig! Die muskelstarke linke Herzkammer (linker Ventrikel) pumpt das $O_2$-reiche Blut über die Aortenklappe in die Aorta.',
              },
            },
            {
              title: 'Die 4 Herzklappen: Rückschlagventile und das Geheimnis der Herztöne',
              text: 'Damit das Blut beim Pumpen niemals rückwärts schwappt, steuern **4 Herzklappen** wie Einbahnstraßen-Ventile den Fluss rein passiv durch Druckunterschiede:\n- **Segelklappen** (zwischen Vorhof und Kammer): rechts die **Trikuspidalklappe** (3 Segel), links die **Mitralklappe** (2 Segel, wie eine Bischofsmütze).\n- **Taschenklappen** (am Ausgang der Kammern): rechts die **Pulmonalklappe** (zur Lungenarterie), links die **Aortenklappe** (zur Aorta).\nUnd das „Bumm-Takk“ im Stethoskop? Der **1. Herzton** entsteht am Beginn der Systole, wenn die **Segelklappen zuschlagen**; der **2. Herzton** am Beginn der Diastole, wenn die **Taschenklappen zuschlagen**!',
              analogy: 'Wie die Flügeltüren in einer Einbahnstraße: Ein Luftstoß von hinten drückt sie auf, Gegendruck von vorn wirft sie hörbar ins Schloss.',
              takeaway: 'Segelklappen (Trikuspidal & Mitral) schließen beim 1. Herzton; Taschenklappen (Pulmonal & Aorta) schließen beim 2. Herzton.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Die zweizipflige Segelklappe zwischen linkem Vorhof und linker Herzkammer trägt den Namen {{1}}.',
                answer: ['Mitralklappe', 'Bikuspidalklappe'],
                options: ['Trikuspidalklappe', 'Mitralklappe', 'Aortenklappe', 'Pulmonalklappe'],
                why: 'Merkhilfe: **Tri**kuspidal (3) liegt rechts, **Mitral** (2) liegt links — und die beiden Taschenklappen heißen nach ihren Gefäßen (Pulmonal- & Aortenklappe).',
              },
            },
            {
              title: 'Systole, Diastole & das Paradoxon der Herzkranzgefäße',
              text: 'Jeder Herzschlag wechselt zwischen zwei Hauptphasen:\n1. **Systole (Anspannung & Auswurf, ca. 0,3 s):** Die Kammern ziehen sich kräftig zusammen → Segelklappen schließen → Druck steigt → Taschenklappen öffnen → Blut schießt in Lungenarterie und Aorta.\n2. **Diastole (Entspannung & Füllung, ca. 0,5 s):** Die Kammern erschlaffen → Taschenklappen schließen → Segelklappen öffnen → frisches Blut strömt aus den Vorhöfen in die Kammern.\n**Überraschend:** Obwohl das Herz voller Blut ist, kann der dicke Herzmuskel seinen Sauerstoff nicht aus den Kammern saugen — er braucht eigene **Herzkranzgefäße (Koronararterien)**, die direkt hinter der Aortenklappe abzweigen. Und sie werden vor allem während der **Diastole** durchblutet, weil der stark angespannte Muskel sie in der Systole zusammendrückt! Verschließt ein Blutgerinnsel eine Koronararterie, droht ein **Herzinfarkt**.',
              pitfall: 'Viele denken, der Herzmuskel werde in der Systole am besten durchblutet — tatsächlich bekommt die linke Kammerwand den Großteil ihres Blutes in der **Entspannungsphase (Diastole)**!',
              takeaway: 'Systole pumpt Blut in den Körper, Diastole füllt die Kammern — und versorgt den Herzmuskel selbst über die Koronararterien.',
              check: {
                type: 'tf',
                statement: 'Die Herzkranzgefäße (Koronararterien) durchbluten die dicke Muskelwand der linken Herzkammer hauptsächlich während der Entspannungsphase (Diastole).',
                answer: true,
                why: 'Richtig! In der Systole presst der hohe Wanddruck des Muskels die Gefäße zusammen — erst in der Diastole fließt das Blut frei durch die Koronararterien.',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktives Herzmodell: Wechsle zwischen Diastole (Füllung) und Systole (Auswurf) und tippe die 4 Bereiche an!',
              diagram: {
                type: 'preset',
                title: 'Aufbau & Pumpzyklus des Herzens',
                preset: 'herz',
              },
            },
            {
              caption: 'Der exakte Einbahnstraßen-Weg des Blutes durch alle 4 Herzräume und alle 4 Klappen.',
              diagram: {
                type: 'flow',
                title: 'Blutfluss durch das Herz (Station für Station)',
                steps: [
                  'Rechter Vorhof → Trikuspidalklappe',
                  'Rechte Kammer → Pulmonalklappe → Lunge',
                  'Lungenvenen → Linker Vorhof → Mitralklappe',
                  'Linke Kammer → Aortenklappe → Aorta (Körper)',
                ],
              },
            },
          ],
          example: {
            problem: 'Bei einem Menschen schließt die **Mitralklappe** nicht mehr vollständig dicht (Mitralklappeninsuffizienz). In welcher Phase des Herzzyklus fließt dabei Blut in die falsche Richtung — und wohin genau?',
            steps: [
              'Position der Mitralklappe abrufen: Sie ist die linke Segelklappe und sitzt zwischen **linkem Vorhof** und **linker Herzkammer**.',
              'Normalfunktion in der Systole prüfen: Wenn sich die linke Kammer in der **Systole** stark zusammenzieht, muss die Mitralklappe fest schließen, damit alles Blut vorwärts durch die Aortenklappe in die Aorta strömt.',
              'Folge der Undichtigkeit ableiten: Ist die Mitralklappe undicht, drückt der hohe Kammerdruck während der **Systole** einen Teil des Blutes **rückwärts zurück in den linken Vorhof** (hörbar als systolisches Herzgeräusch!).',
              'Auswirkung verstehen: Der linke Vorhof wird stärker gedehnt, und langfristig kann sich Blut in die Lungengefäße zurückstauen.',
            ],
            answer: 'Während der **Systole** (Kammerauswurf) strömt Blut durch die undichte Mitralklappe rückwärts aus der linken Kammer zurück in den linken Vorhof.',
            checkpoint: {
              afterStep: 2,
              question: 'Welche Klappe müsste im Gegensatz dazu undicht sein, damit in der **Diastole** Blut aus der Hauptschlagader zurück in die linke Kammer läuft?',
              options: [
                'Die Aortenklappe (Taschenklappe am Ausgang der linken Kammer)',
                'Die Trikuspidalklappe auf der rechten Seite',
              ],
              correct: 0,
              explain: 'Genau! In der Diastole verhindert die geschlossene Aortenklappe den Rückfluss aus der Aorta in die erschlaffte linke Kammer.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke im Herzmodell auf die **linke Herzhälfte**, die das sauerstoffreiche Blut mit starker Muskelwand in den gesamten Körper pumpt.',
              diagram: {
                type: 'preset',
                title: 'Herzhälften & Klappen',
                preset: 'herz',
              },
              targetId: 'linker_teil',
              hints: ['Beachte die anatomische Sicht von vorn: Die linke Herzhälfte der Person liegt im Bild rechts (rot markiert)!'],
              explain: 'In der medizinischen Vorderansicht liegt die linke Herzhälfte (sauerstoffreich, rot) stets auf der rechten Bildseite.',
            },
            {
              type: 'hotspot',
              afterBite: 1,
              prompt: 'Klicke im Herzmodell auf die **Herzklappen (Ventile)**, die wie Rückschlagventile den Rückfluss des Blutes verhindern.',
              diagram: {
                type: 'preset',
                title: 'Rückschlagventile des Herzens',
                preset: 'herz',
              },
              targetId: 'klappen',
              hints: ['Sie sitzen als kleine Ventile zwischen Vorhöfen, Kammern und großen Gefäßen.'],
              explain: 'Segel- und Taschenklappen garantieren den gerichteten Einbahnstraßen-Blutfluss bei jedem Herzschlag.',
            },
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Verfolge ein rotes Blutkörperchen auf seinem Weg durch das Herz und die Lunge — bringe die Stationen in die richtige Reihenfolge!',
              items: [
                'Rechter Vorhof (empfängt O₂-armes Blut aus dem Körper)',
                'Trikuspidalklappe → Rechte Herzkammer',
                'Pulmonalklappe → Lunge (nimmt O₂ auf)',
                'Linker Vorhof → Mitralklappe',
                'Linke Herzkammer → Aortenklappe → Aorta',
              ],
              hints: ['Erst rechts (Körper → Lunge), dann links (Lunge → Aorta).'],
              explain: 'Rechter Vorhof → rechte Kammer → Lunge → linker Vorhof → linke Kammer → Aorta: So schließen sich beide Kreisläufe lückenlos.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Sortiere jede Klappe und Aussage korrekt in **Segelklappen / Systole** vs. **Taschenklappen / Diastole**.',
              groups: ['Segelklappen (AV-Klappen)', 'Taschenklappen', 'Systole vs. Diastole'],
              items: [
                { text: 'Trikuspidalklappe (rechts, 3 Segel)', group: 0 },
                { text: 'Mitralklappe (links, 2 Segel)', group: 0 },
                { text: 'Aortenklappe (Ausgang linke Kammer)', group: 1 },
                { text: 'Pulmonalklappe (Ausgang rechte Kammer)', group: 1 },
                { text: 'Systole = Auswurfphase; Diastole = Füllungsphase & Koronardurchblutung', group: 2 },
              ],
              hints: ['Trikuspidal & Mitral = Segelklappen; Aorta & Pulmonal = Taschenklappen.'],
              explain: 'Die vier Herzklappen teilen sich paarweise in zwei Segelklappen und zwei Taschenklappen.',
            },
            {
              type: 'spotError',
              prompt: 'Finale: Finde die fachlich falsche Aussage über den Aufbau und die Versorgung des Herzens!',
              steps: [
                'Die Herzscheidewand (Septum) trennt sauerstoffarmes Blut rechts streng von sauerstoffreichem Blut links.',
                'Der 1. Herzton entsteht beim Zuschlagen der Segelklappen zu Beginn der Systole, der 2. beim Schluss der Taschenklappen.',
                'Da das Herz innen ständig mit Blut gefüllt ist, ernährt sich die dicke linke Kammerwand direkt durch Aufnahme aus dem Kammerblut — eigene Gefäße braucht sie nicht.',
                'In der Diastole entspannt sich der Herzmuskel, sodass Blut aus den Vorhöfen einströmt und die Koronararterien gut durchblutet werden.',
              ],
              errorIndex: 2,
              fixes: [
                'Die dicke Herzmuskelwand braucht eigene Herzkranzgefäße (Koronararterien) von außen — Diffusion aus den Herzkammern reicht bei weitem nicht aus.',
                'Der 1. Herzton entsteht beim Öffnen der Aortenklappe.',
                'Das Septum lässt im gesunden Erwachsenenherz beide Blutarten mischen.',
              ],
              correctFix: 0,
              hints: ['Warum kann ein Verschluss der Herzkranzgefäße überhaupt zu einem Herzinfarkt führen?'],
              explain: 'Gerade weil der Herzmuskel vollständig von seinen eigenen Koronararterien abhängt, ist deren Verschluss akut lebensbedrohlich.',
            },
          ],
        }),
      },

      /* ---------- Lektion 6 ---------- */
      {
        id: 'smed-l6',
        title: 'Erregungsleitung & EKG verstehen: Sinusknoten, P-QRS-T & Herzzeitvolumen',
        goal: 'Das autonome Reizleitungssystem vom Sinusknoten bis zu den Purkinje-Fasern nachvollziehen, die Grundwellen eines EKGs lesen und das Herzzeitvolumen berechnen.',
        set: makeSet('smed-l6-set', now, {
          kind: 'general',
          topic: 'Erregungsleitung, EKG (P-QRS-T) & Herzzeitvolumen',
          intro: 'Das Herz wartet nicht auf jeden einzelnen Befehl aus dem Gehirn — es trägt seinen eigenen elektrischen Taktgeber in sich! Hier entschlüsselst du das Reizleitungssystem, die berühmte P-QRS-T-Kurve im EKG und das Herzzeitvolumen.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Herz-Elektrik & Leistungsmesser: Das EKG zum Sprechen bringen',
            role: 'Funktionsdiagnostik-Trainee',
            setting: 'Auf dem Monitor läuft eine grüne Zackenlinie mit P, QRS und T, während die Herzfrequenz bei Belastung ansteigt — was passiert genau in jeder Millisekunde?',
            goal: 'Ordne die Stationen der Erregungsleitung, deute P, QRS und T korrekt und stelle das Herzzeitvolumen im interaktiven Regler exakt ein.',
          },
          glossary: [
            { term: 'Sinusknoten', def: 'Primärer elektrischer Taktgeber (Schrittmacher) im rechten Vorhof; erzeugt autonom rund 60–80 Impulse pro Minute.' },
            { term: 'AV-Knoten (Atrioventrikularknoten)', def: 'Elektrische Übergangsstation zwischen Vorhöfen und Kammern; verzögert das Signal kurz (~0,1 s), damit sich die Kammern vor dem Auswurf vollständig füllen.' },
            { term: 'His-Bündel, Tawara-Schenkel & Purkinje-Fasern', def: 'Schnelle elektrische „Autobahnen“, die den Impuls blitzartig in beide Herzkammern von der Herzspitze aufwärts verteilen.' },
            { term: 'EKG (Elektrokardiogramm)', def: 'Aufzeichnung der winzigen elektrischen Spannungsschwankungen des Herzens an der Hautoberfläche (P-Welle, QRS-Komplex, T-Welle).' },
            { term: 'Herzzeitvolumen (HZV)', def: 'Blutmenge, die das Herz pro Minute in den Kreislauf pumpt: HZV = Herzfrequenz (HF) × Schlagvolumen (SV).' },
          ],
          bites: [
            {
              title: 'Der eingebaute Stromkreis: Warum der AV-Knoten bewusst bremst',
              text: 'Ein isoliertes Herz könnte mit Sauerstoff versorgt sogar außerhalb des Körpers weiterschlagen (**Autonomie**)! Der Takt startet im **Sinusknoten** oben im rechten Vorhof (60–80 Impulse/min; das vegetative Nervensystem passt nur das Tempo an). Die elektrische Welle breitet sich über beide Vorhöfe aus und trifft auf den **AV-Knoten** an der Vorhof-Kammer-Grenze — das einzige elektrische Tor durch das isolierende Herzskelett! Dort wird der Impuls absichtlich für rund **0,1 Sekunden gebremst**: So ziehen sich erst die Vorhöfe zusammen und füllen die Kammern randvoll. Danach rast der Impuls über das **His-Bündel**, die beiden **Tawara-Schenkel** und die feinen **Purkinje-Fasern** in die Kammern, damit sie sich von unten (Herzspitze) nach oben kräftig auspressen!',
              analogy: 'Wie beim Ausdrücken einer Zahnpastatube: Erst voll laufen lassen (AV-Pause), dann zügig von unten nach oben Richtung Klappen ausdrücken (Purkinje-Fasern)!',
              takeaway: 'Sinusknoten gibt den Takt, AV-Knoten sorgt für die nötige Füllpause, His-Bündel → Tawara-Schenkel → Purkinje-Fasern zünden die Kammern synchron.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welchen wichtigen Zweck erfüllt die kurze Verzögerung des elektrischen Signals im **AV-Knoten**?',
                options: [
                  'Sie verhindert, dass die Vorhöfe überhaupt erregt werden',
                  'Sie gibt den Vorhöfen Zeit, ihr Blut in die Kammern zu pumpen, bevor die Kammern sich zusammenziehen',
                  'Sie halbiert die Sauerstoffmenge im Blut',
                ],
                correct: 1,
                why: 'Genau! Würden Vorhöfe und Kammern gleichzeitig zucken, wäre die Kammerfüllung ineffizient — die AV-Pause optimiert die Füllung.',
              },
            },
            {
              title: 'P-QRS-T im EKG: Was jede Zacke wirklich zeigt',
              text: 'Ein **EKG (Elektrokardiogramm)** misst keine Muskelkraft direkt, sondern die **elektrische Erregungsausbreitung und -rückbildung** über das Herzgewebe:\n- **P-Welle:** Elektrische **Erregung der beiden Vorhöfe** (ausgelöst vom Sinusknoten).\n- **PQ-Zeit:** Überleitung und kurze Pause im AV-Knoten.\n- **QRS-Komplex:** Schnelle, starke **Erregung der beiden Herzkammern** — weil die Kammern viel Muskelmasse besitzen, ist dieser Ausschlag besonders hoch und spitz!\n- **ST-Strecke:** Beide Kammern sind vollständig erregt (wichtiger Hinweisbereich für Durchblutungsstörungen).\n- **T-Welle:** **Erregungsrückbildung (Repolarisation)** der Herzkammern — der Herzmuskel macht sich bereit für den nächsten Schlag.',
              pitfall: 'Ein normales EKG zeigt eine saubere **elektrische** Aktivität — über die tatsächliche mechanische Pumpleistung sagt erst die Kombination mit Puls, Blutdruck oder Ultraschall (Echo) alles aus!',
              takeaway: 'Merkregel fürs EKG: **P** = Vorhöfe erregt, **QRS** = Kammern erregt, **T** = Kammern erholen sich elektrisch.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Die elektrische Erregung der muskelstarken beiden Herzkammern zeigt sich im EKG als hoher, spitzer {{1}}.',
                answer: ['QRS-Komplex', 'QRS'],
                options: ['P-Welle', 'QRS-Komplex', 'T-Welle', 'PQ-Zeit'],
                why: 'Die große Muskelmasse der beiden Ventrikel erzeugt den markantesten elektrischen Ausschlag im EKG: den QRS-Komplex.',
              },
            },
            {
              title: 'Herzfrequenz, Schlagvolumen & Herzzeitvolumen (HZV)',
              text: 'Wie viel Blut fördert dein Herz in einer Minute? Das verrät eine zentrale Formel der Kreislaufphysiologie:\n$$HZV = HF \\cdot SV$$\n- **Herzfrequenz ($HF$):** Schläge pro Minute (Ruhe-Norm bei Erwachsenen ca. **60–80/min**; unter 60 = langsamer Puls / **Bradykardie**, über 100 = schneller Puls / **Tachykardie**).\n- **Schlagvolumen ($SV$):** Blutmenge pro Schlag aus einer Kammer (in Ruhe ca. **70 ml**).\n- **Herzzeitvolumen ($HZV$):** In Ruhe rund $70 \\times 70\\,\\text{ml} \\approx 4{,}9\\,\\text{L/min}$ — fast dein gesamtes Blutvolumen in einer einzigen Minute! Bei Ausdauersportler:innen wächst das Schlagvolumen (z. B. $100\\,\\text{ml}$), sodass ihr **Ruhepuls** entspannt auf **45–55/min** sinken kann und trotzdem 5 L/min liefert.',
              analogy: 'Ob du 5 Liter Wasser mit 70 kleinen Bechern (70 ml) oder 50 größeren Bechern (100 ml) schöpfst — am Ende kommt dieselbe Menge an, aber das trainierte Sportherz arbeitet ruhiger.',
              takeaway: 'HZV = Herzfrequenz × Schlagvolumen: In Ruhe ca. 5 L/min, unter Belastung durch höhere HF und höheres SV auf das 3- bis 4-Fache steigerbar.',
              check: {
                type: 'estimate',
                q: 'Wie hoch ist das ungefähre **Herzzeitvolumen (HZV)** eines gesunden Erwachsenen in **Ruhe** (in Litern pro Minute)?',
                min: 1,
                max: 15,
                step: 0.5,
                unit: 'L/min',
                answer: 5,
                tolerance: 1,
                why: 'Bei ca. 70 Schlägen/min × 70 ml Schlagvolumen pumpt jede Herzhälfte rund 4,9 bis 5 Liter Blut pro Minute.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die elektrische Leitungsbahn vom Sinusknoten bis in die Kammermuskulatur.',
              diagram: {
                type: 'flow',
                title: 'Autonomes Erregungsleitungssystem des Herzens',
                steps: [
                  'Sinusknoten (Taktgeber: ~60–80/min)',
                  'AV-Knoten (Verzögerung ~0,1 s)',
                  'His-Bündel (Stamm im Septum)',
                  'Tawara-Schenkel (rechts & links)',
                  'Purkinje-Fasern (Kammermyokard)',
                ],
              },
            },
            {
              caption: 'Die fünf Standard-Abschnitte eines normalen EKG-Zyklus.',
              diagram: ekgFlowDiagram,
            },
          ],
          example: {
            problem: 'Vergleiche das Herzzeitvolumen ($HZV = HF \\cdot SV$) von **Alex (untrainiert, Ruhe: $HF = 75/\\text{min}$, $SV = 70\\,\\text{ml}$)** mit **Sam (Ausdauerläuferin, Ruhe: $HF = 50/\\text{min}$, $SV = 105\\,\\text{ml}$)** — und berechne Sams HZV beim schnellen 10-km-Lauf ($HF = 160/\\text{min}$, $SV = 125\\,\\text{ml}$).',
            steps: [
              'Alex in Ruhe berechnen: $HZV_{\\text{Alex}} = 75 \\times 70\\,\\text{ml} = 5.250\\,\\text{ml/min} = 5{,}25\\,\\text{L/min}$.',
              'Sam in Ruhe berechnen: $HZV_{\\text{Sam, Ruhe}} = 50 \\times 105\\,\\text{ml} = 5.250\\,\\text{ml/min} = 5{,}25\\,\\text{L/min}$ — exakt dieselbe Grundversorgung bei deutlich niedrigerem Ruhepuls!',
              'Sam im Lauf berechnen: $HZV_{\\text{Sam, Lauf}} = 160 \\times 125\\,\\text{ml} = 20.000\\,\\text{ml/min} = 20{,}0\\,\\text{L/min}$.',
              'Physiologische Bedeutung erkennen: Das trainierte Herz vervierfacht seine Förderleistung unter Belastung und schont sich in Ruhe durch weniger Schläge pro Minute.',
            ],
            answer: 'Beide liefern in Ruhe 5,25 L/min; unter Belastung erreicht das trainierte Herz 20,0 L/min.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die **5 Stationen der elektrischen Erregungsleitung** im Herzen in ihre exakte zeitliche Abfolge.',
              items: [
                'Sinusknoten (primärer Schrittmacher im rechten Vorhof)',
                'AV-Knoten (kurze Verzögerung an der Vorhof-Kammer-Grenze)',
                'His-Bündel (Leitungsstamm in der Herzscheidewand)',
                'Tawara-Schenkel (rechter und linker Leitungsast)',
                'Purkinje-Fasern (feine Verzweigung in der Kammerwand)',
              ],
              hints: ['Start immer am Sinusknoten, dann AV-Bremse, dann His → Tawara → Purkinje.'],
              explain: 'Nur diese strikte Reihenfolge sorgt dafür, dass zuerst die Vorhöfe und danach die Kammern von der Spitze aufwärts pumpen.',
            },
            makeLabelTask(
              'Beschrifte die zentralen Abschnitte des normalen EKGs im Ablauf.',
              ekgFlowDiagram,
              [0, 1, 2, 4],
              ['Von links nach rechts: Vorhoferregung (P), Pause (PQ), Kammererregung (QRS), Erholung (T).'],
              'P-Welle, PQ-Zeit, QRS-Komplex und T-Welle bilden den kompletten elektrischen Herzzyklus ab.',
            ),
            {
              type: 'tune',
              afterBite: 2,
              prompt: 'Physiologie-Regler: Bei einem zügigen Ausdauerlauf braucht der Körper ein **Herzzeitvolumen (HZV) von ca. 12,0 L/min**! Stelle Herzfrequenz (`HF`) und Schlagvolumen (`SV`) passend ein.',
              expr: '(HF * SV) / 1000',
              vars: [
                { name: 'HF', label: 'Herzfrequenz', min: 40, max: 180, step: 5, init: 60, unit: '/min' },
                { name: 'SV', label: 'Schlagvolumen', min: 50, max: 130, step: 5, init: 65, unit: 'ml' },
              ],
              result: { label: 'Herzzeitvolumen (HZV)', unit: 'L/min' },
              plot: { xVar: 'HF' },
              goal: {
                kind: 'target',
                value: 12,
                tolerance: 0.6,
                claim: 'Erreiche ein Belastungs-HZV von 12,0 ± 0,6 L/min (z. B. HF = 120/min und SV = 100 ml).',
              },
              predictFirst: {
                q: 'Was passiert mit dem HZV, wenn sich die Herzfrequenz von 60 auf 120/min verdoppelt (bei gleichem Schlagvolumen)?',
                options: [
                  'Das HZV verdoppelt sich ebenfalls linear',
                  'Das HZV bleibt unverändert',
                  'Das HZV halbiert sich',
                ],
                correct: 0,
              },
              hints: ['Rechne HF × SV ÷ 1000 — z. B. 120 × 100 ÷ 1000 = 12,0 L/min oder 150 × 80 ÷ 1000 = 12,0 L/min!'],
              explain: 'In der Praxis steigert der Körper bei Belastung beide Faktoren gleichzeitig: Herzfrequenz und Schlagvolumen.',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verbinde jeden EKG-Abschnitt bzw. Taktgeber mit dem passenden elektrischen Ereignis im Herzen.',
              nodes: [
                { id: 'p_welle', label: 'P-Welle', role: 'EKG' },
                { id: 'qrs', label: 'QRS-Komplex', role: 'EKG' },
                { id: 't_welle', label: 'T-Welle', role: 'EKG' },
                { id: 'av', label: 'AV-Knoten', role: 'Leitung' },
                { id: 'vorhof', label: 'Erregung der Vorhöfe', role: 'Vorgang' },
                { id: 'kammer', label: 'Erregung der Herzkammern', role: 'Vorgang' },
                { id: 'rueck', label: 'Erregungsrückbildung der Kammern', role: 'Vorgang' },
                { id: 'pause', label: 'Kurze Überleitungspause (~0,1 s)', role: 'Vorgang' },
              ],
              edgeKinds: [{ id: 'zeigt', label: 'entspricht', tone: 'blue' }],
              expected: [
                { from: 'p_welle', to: 'vorhof', kind: 'zeigt' },
                { from: 'qrs', to: 'kammer', kind: 'zeigt' },
                { from: 't_welle', to: 'rueck', kind: 'zeigt' },
                { from: 'av', to: 'pause', kind: 'zeigt' },
              ],
              hints: ['P = Vorhöfe, QRS = Kammern, T = Rückbildung, AV = Pause.'],
              explain: 'Wer diese vier Zuordnungen beherrscht, versteht die Grundstruktur jedes 12-Kanal-EKGs.',
            },
            {
              type: 'multi',
              prompt: 'Finale: Welche Aussagen zu Erregungsleitung, EKG und Herzzeitvolumen sind medizinisch korrekt?',
              options: [
                'Der Sinusknoten im rechten Vorhof ist der primäre Schrittmacher des gesunden Herzens.',
                'Ein niedriger Ruhepuls von 50/min kann bei gut trainierten Ausdauersportler:innen wegen eines größeren Schlagvolumens völlig gesund sein.',
                'Die T-Welle im EKG entspricht der elektrischen Erregungsrückbildung (Repolarisation) der Herzkammern.',
                'Ohne einen ständigen Einzelbefehl aus dem Großhirn für jeden einzelnen Schlag bleibt das Herz sofort stehen.',
              ],
              correct: [0, 1, 2],
              hints: ['Drei Aussagen stimmen — erinnere dich an die Autonomie des Herzens!'],
              explain: 'Das Herz erzeugt seinen eigenen Rhythmus autonom im Sinusknoten; Sympathikus und Parasympathikus regulieren lediglich Tempo und Kraft.',
            },
          ],
        }),
      },

      /* ---------- Lektion 7 ---------- */
      {
        id: 'smed-l7',
        title: 'Blutkreislauf, Gefäße & Blutdruck: Arterien, Venen, Kapillaren & Blutbestandteile',
        goal: 'Großen und kleinen Kreislauf sicher unterscheiden, Arterien, Venen und Kapillaren nach Bau und Funktion abgrenzen, Blutdruckwerte (SBP/DBP/MAP) deuten und alle Blutbestandteile kennen.',
        set: makeSet('smed-l7-set', now, {
          kind: 'general',
          topic: 'Blutkreislauf, Gefäßtypen, Blutdruck & Blutbestandteile',
          intro: 'Rund 100.000 Kilometer Blutgefäße durchziehen deinen Körper — zweieinhalbmal um die ganze Erde! Entdecke, wie Körper- und Lungenkreislauf ineinandergreifen, wie dein Blutdruck entsteht und was im „flüssigen Organ“ Blut schwimmt.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Das 100.000-km-Netz: Druck, Strömung & Blut-Zellen verstehen',
            role: 'Kreislauf-Analyst:in',
            setting: 'Warum führt eine „Arterie“ manchmal sauerstoffarmes Blut, wie kommt das Blut aus den Füßen gegen die Schwerkraft hoch — und was bedeutet 120/80 mmHg wirklich?',
            goal: 'Trenne Gefäßtypen sauber, berechne den mittleren arteriellen Druck (MAP) und meistere den Alltagstest bei Kreislauf-Warnzeichen.',
          },
          glossary: [
            { term: 'Arterie (Schlagader)', def: 'Blutgefäß, das Blut immer vom Herzen WEG führt — muskelstark und elastisch (Windkesselfunktion), unabhängig vom Sauerstoffgehalt!' },
            { term: 'Vene (Blutader)', def: 'Blutgefäß, das Blut immer zum Herzen HIN führt — dünnwandiger, mit niedrigerem Druck und oft mit Venenklappen gegen Rückfluss.' },
            { term: 'Kapillare (Haargefäß)', def: 'Mikroskopisch feines Austauschgefäß mit hauchdünner einschichtiger Wand — hier treten O₂, CO₂ und Nährstoffe über.' },
            { term: 'Blutdruck (Systole / Diastole)', def: 'Druck des Blutes auf die Arterienwand in mmHg: oberer Wert (Systole) beim Auswurf, unterer Wert (Diastole) in der Füllungsphase.' },
            { term: 'Erythrozyten, Leukozyten & Thrombozyten', def: 'Die drei Blutzelltypen: rote Blutkörperchen (O₂-Transport), weiße Blutkörperchen (Immunabwehr) und Blutplättchen (Blutstillung/Gerinnung).' },
          ],
          bites: [
            {
              title: 'Großer & kleiner Kreislauf — und die wichtigste Arterien-Falle!',
              text: 'Unser Kreislauf ist eine **geschlossene Acht** aus zwei hintereinandergeschalteten Schleifen:\n1. **Kleiner Kreislauf (Lungenkreislauf):** Rechte Herzkammer → **Lungenarterie** ($O_2$-arm!) → Lungenkapillaren ($O_2$ rein, $CO_2$ raus) → **Lungenvenen** ($O_2$-reich!) → linker Vorhof.\n2. **Großer Kreislauf (Körperkreislauf):** Linke Herzkammer → **Aorta** & Körperarterien ($O_2$-reich) → Körperkapillaren (Versorgung aller Organe & Muskeln) → Körpervenen & Hohlvenen ($O_2$-arm) → rechter Vorhof.',
              contrast: {
                myth: '„Arterien führen immer sauerstoffreiches Blut und Venen immer sauerstoffarmes Blut.“',
                reality: 'Die Regel hängt **ausschließlich von der Fließrichtung** ab: **Arterien = weg vom Herzen**, **Venen = hin zum Herzen**! Im Lungenkreislauf ist der Sauerstoffgehalt genau umgekehrt (Lungenarterie = $O_2$-arm, Lungenvene = $O_2$-reich).',
                why: 'Wer sich „**A**rterie = **A**b vom Herzen“ merkt, tappt nie wieder in die Lungenkreislauf-Falle!',
              },
              takeaway: 'Arterien laufen immer vom Herzen weg, Venen immer zum Herzen hin — im Lungenkreislauf drehen sich die Farben rot und blau um!',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Die Lungenarterie (Arteria pulmonalis) transportiert sauerstoffarmes Blut von der rechten Herzkammer zur Lunge.',
                answer: true,
                why: 'Genau! Sie führt vom Herzen weg (→ Arterie) und bringt das verbrauchte, $O_2$-arme Blut zum Auftanken in die Lunge.',
              },
            },
            {
              title: 'Arterien, Kapillaren, Venen & die Physik des Blutdrucks',
              text: 'Jeder Gefäßtyp hat eine maßgeschneiderte Wand:\n- **Arterien:** Dicke, elastische Muskelwand. Herznah wirken sie wie ein **Windkessel** — sie dehnen sich in der Systole aus und federn in der Diastole zurück, sodass das Blut gleichmäßig weiterfließt.\n- **Kapillaren:** Nur eine einzige hauchdünne Zellschicht (Endothel), langsamer Fluss → ideal für den **Stoffaustausch**!\n- **Venen:** Dünnere Wand, niedriger Druck; in den Beinen verhindern **Venenklappen** zusammen mit der **Muskelpumpe** (Wadenmuskulatur drückt Venen beim Gehen aus), dass Blut nach unten versackt.\nDer **Blutdruck** wird in **mmHg** (Millimeter Quecksilbersäule) als **Systole / Diastole** angegeben (optimal ca. **120 / 80 mmHg**; dauerhaft $\\ge 140/90\\,\\text{mmHg}$ gilt als **Bluthochdruck / Hypertonie**). Entscheidend für die Organdurchblutung ist der **mittlere arterielle Druck**: $MAP \\approx DBP + \\frac{1}{3}(SBP - DBP)$ (Norm ca. 70–100 mmHg).',
              analogy: 'Arterien sind Hochdruck-Gummischläuche, Kapillaren feine Bewässerungs-Poren, und Venen Rücklaufrohre mit Rückschlagklappen.',
              takeaway: 'Blutdruck = Systole (Auswurf) / Diastole (Restdruck); Venenklappen + Wadenmuskelpumpe bringen das Blut gegen die Schwerkraft zurück zum Herzen.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welcher Mechanismus unterstützt den Rückfluss des venösen Blutes aus den Beinen gegen die Schwerkraft besonders wirksam?',
                options: [
                  'Die Muskelpumpe der Beinmuskulatur im Zusammenspiel mit den Venenklappen',
                  'Die Aortenklappe im rechten Knie',
                  'Hoher systolischer Druck von 120 mmHg in den Fußvenen',
                ],
                correct: 0,
                why: 'Richtig! Beim Gehen pressen die Wadenmuskeln die tiefen Beinvenen aus; Venenklappen sorgen dafür, dass das Blut nur herzwärts strömt.',
              },
            },
            {
              title: 'Blut als flüssiges Organ: Plasma & die 3 Zellfamilien',
              text: 'Ein Erwachsener hat rund **4,5 bis 6 Liter Blut** (~7–8 % des Körpergewichts). Zentrifugiert man eine Blutprobe, trennt sie sich klar in:\n- **Blutplasma (~55 %):** Zu über 90 % Wasser, darin gelöste **Bluteiweiße** (z. B. Albumin, Antikörper, Gerinnungsfaktoren), Nährstoffe (Glukose), Hormone und Elektrolyte.\n- **Rote Blutkörperchen (Erythrozyten, ~44 %):** Kernlose, biegsame Scheibchen voller rotem Blutfarbstoff **Hämoglobin** — transportieren fast den gesamten **Sauerstoff** (Lebensdauer ~120 Tage; Anteil am Blutvolumen = **Hämatokrit**).\n- **Weiße Blutkörperchen (Leukozyten, < 1 %):** Die mobile **Immunpolizei** gegen Bakterien, Viren und entartete Zellen.\n- **Blutplättchen (Thrombozyten, < 1 %):** Zellbruchstücke aus dem Knochenmark, die bei Gefäßverletzungen blitzschnell die **Blutstillung** einleiten.',
              analogy: 'Blutplasma ist der Fluss, Erythrozyten sind die Sauerstoff-Frachtschiffe, Leukozyten die Küstenwache und Thrombozyten das schnelle Dichtungsteam bei einem Leck.',
              takeaway: 'Blut = ~55 % flüssiges Plasma + ~45 % Zellen: Erythrozyten ($O_2$), Leukozyten (Abwehr) und Thrombozyten (Gerinnung).',
              figure: 2,
              check: {
                type: 'gap',
                prompt: 'Die kernlosen roten Blutkörperchen, die mit Hämoglobin Sauerstoff durch den Körper transportieren, heißen {{1}}.',
                answer: ['Erythrozyten'],
                options: ['Erythrozyten', 'Leukozyten', 'Thrombozyten', 'Osteoblasten'],
                why: 'Merkhilfe aus dem Griechischen: **erythrós** = rot (Erythrozyten), **leukós** = weiß (Leukozyten), **thrómbos** = Klumpen/Gerinnsel (Thrombozyten).',
              },
            },
          ],
          figures: [
            {
              caption: 'Der geschlossene Doppelkreislauf: Tippe Lunge, Herz, Arterien, Venen und Körperkapillaren an!',
              diagram: {
                type: 'preset',
                title: 'Großer und kleiner Blutkreislauf',
                preset: 'blutkreislauf',
              },
            },
            {
              caption: 'Arterien, Kapillaren und Venen im funktionellen Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Gefäßtypen im Überblick',
                columns: [
                  {
                    title: 'Arterien (vom Herzen weg)',
                    items: ['Dicke, muskulöse, elastische Wand', 'Hoher Druck (Windkesselfunktion)', 'Keine Klappen (außer am Herz)', 'Fühlen als Puls'],
                  },
                  {
                    title: 'Kapillaren (Austausch)',
                    items: ['Hauchdünn (1 Zellschicht)', 'Sehr langsame Strömung', 'Riesige Gesamtfläche', 'Austausch von O₂, CO₂, Nährstoffen'],
                  },
                  {
                    title: 'Venen (zum Herzen hin)',
                    items: ['Dünnere, dehnbare Wand', 'Niedriger Druck (Blutspeicher)', 'Venenklappen in den Beinen', 'Angetrieben durch Muskelpumpe'],
                  },
                ],
              },
            },
            {
              caption: 'Typische prozentuale Zusammensetzung des menschlichen Blutes (Hämatokrit ca. 44 %).',
              diagram: {
                type: 'pie',
                title: 'Bestandteile des menschlichen Blutes',
                unit: '%',
                slices: [
                  { label: 'Blutplasma (flüssig)', value: 55 },
                  { label: 'Erythrozyten (O₂)', value: 44 },
                  { label: 'Leuko- & Thrombozyten', value: 1 },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei einer Ruhe-Blutdruckmessung zeigt das Gerät **150 / 90 mmHg** an. Berechne (a) den Pulsdruck (Blutdruckamplitude) und (b) den mittleren arteriellen Druck (**MAP**) und ordne den Wert sachlich ein.',
            steps: [
              'Werte ablesen: Systolischer Blutdruck $SBP = 150\\,\\text{mmHg}$, diastolischer Blutdruck $DBP = 90\\,\\text{mmHg}$.',
              'Pulsdruck berechnen: $SBP - DBP = 150 - 90 = 60\\,\\text{mmHg}$ (normal etwa 40–50 mmHg).',
              'Mittleren arteriellen Druck (MAP) berechnen: $MAP = DBP + \\frac{1}{3}(SBP - DBP) = 90 + \\frac{60}{3} = 90 + 20 = 110\\,\\text{mmHg}$.',
              'Einordnung (edukativ): Ein einzelner erhöhter Wert kann durch Stress, Kaffee oder Bewegung entstehen. Bleibt der Ruhe-Blutdruck bei wiederholten Messungen $\\ge 140/90\\,\\text{mmHg}$, sollte dies ärztlich abgeklärt werden, weil dauerhafter Hochdruck Gefäßwände, Herz, Gehirn und Nieren belastet.',
            ],
            answer: 'Pulsdruck = 60 mmHg, MAP = 110 mmHg; bei wiederholten Ruhe-Werten dieser Höhe ist eine ärztliche Abklärung sinnvoll.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke in der Kreislauf-Grafik auf den Bereich, in dem die roten Blutkörperchen **Sauerstoff und Nährstoffe direkt an die Körperzellen abgeben** (**Körperkapillaren**).',
              diagram: {
                type: 'preset',
                title: 'Stationen im Blutkreislauf',
                preset: 'blutkreislauf',
              },
              targetId: 'koerper',
              hints: ['Schau unten in der Grafik auf das Ziel des großen Körperkreislaufs!'],
              explain: 'In den hauchdünnen Körperkapillaren erfolgt der eigentliche Austausch von $O_2$, $CO_2$ und Nährstoffen mit dem Gewebe.',
            },
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Eigenschaft dem richtigen **Gefäßtyp** zu.',
              groups: ['Arterien', 'Venen', 'Kapillaren'],
              items: [
                { text: 'Führen das Blut immer vom Herzen weg und besitzen eine dicke elastische Wand', group: 0 },
                { text: 'Nutzen Venenklappen und die Wadenmuskelpumpe für den Rückfluss zum Herzen', group: 1 },
                { text: 'Bestehen aus nur einer einzigen Zellschicht für den direkten Stoffaustausch', group: 2 },
                { text: 'Dämpfen Druckspitzen durch ihre Windkesselfunktion', group: 0 },
                { text: 'Dienen wegen ihrer Dehnbarkeit als großer Blutspeicher im Niederdrucksystem', group: 1 },
              ],
              hints: ['Hochdruck/weg vom Herzen = Arterien; Rückfluss/Klappen = Venen; 1 Zellschicht/Austausch = Kapillaren.'],
              explain: 'Bau und Funktion jedes Gefäßtyps spiegeln exakt den dort herrschenden Druck und seine Aufgabe wider.',
            },
            {
              type: 'tune',
              afterBite: 1,
              prompt: 'Blutdruck-Physiologie: Der Ausgangswert liegt bei erhöhten 155/95 mmHg ($MAP = 115\\,\\text{mmHg}$). Stelle systolischen (`SBP`) und diastolischen (`DBP`) Druck so ein, dass ein optimaler **mittlerer arterieller Druck (MAP) um 93 mmHg** (z. B. 120/80) entsteht!',
              expr: 'DBP + (SBP - DBP) / 3',
              vars: [
                { name: 'SBP', label: 'Systolischer Druck', min: 90, max: 180, step: 5, init: 155, unit: 'mmHg' },
                { name: 'DBP', label: 'Diastolischer Druck', min: 50, max: 115, step: 5, init: 95, unit: 'mmHg' },
              ],
              result: { label: 'Mittlerer arterieller Druck (MAP)', unit: 'mmHg' },
              plot: { xVar: 'SBP' },
              goal: {
                kind: 'target',
                value: 93,
                tolerance: 3,
                claim: 'Erreiche einen gesunden MAP von 93 ± 3 mmHg (optimaler Richtwert: 120/80 mmHg → 93,3 mmHg).',
              },
              predictFirst: {
                q: 'Warum zählt der diastolische Druck (DBP) in der MAP-Formel doppelt so stark wie der systolische (SBP)?',
                options: [
                  'Weil die Diastole in Ruhe etwa doppelt so lange dauert wie die Systole',
                  'Weil der diastolische Druck immer höher ist als der systolische',
                  'Weil in der Systole gar kein Blut fließt',
                ],
                correct: 0,
              },
              hints: ['Probiere den klassischen Optimalwert SBP = 120 und DBP = 80: 80 + (120 − 80) / 3 = 93,3 mmHg!'],
              explain: 'Da das Herz in Ruhe rund zwei Drittel des Zyklus in der Diastole verbringt, bestimmt DBP den mittleren Gefäßdruck besonders stark.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              prompt: 'Ergänze die vier zentralen Bestandteile des Blutes.',
              text: 'Rund 55 % des Blutes bestehen aus flüssigem {{1}}. Sauerstoff wird über Hämoglobin in den {{2}} transportiert, Krankheitserreger bekämpfen die {{3}}, und bei einer Schnittwunde starten die {{4}} die Blutstillung.',
              gaps: [['Blutplasma', 'Plasma'], ['Erythrozyten'], ['Leukozyten'], ['Thrombozyten']],
              distractors: ['Alveolen', 'Osteoklasten'],
              hints: ['1: flüssiger Anteil; 2: rot; 3: weiß; 4: Blutplättchen.'],
              explain: 'Plasma, Erythrozyten, Leukozyten und Thrombozyten machen das Blut zu Transport-, Abwehr- und Reparatursystem zugleich.',
            },
            {
              type: 'scenario',
              prompt: 'Finale (Alltags-Triage): Bei einem Familienfest klagt Onkel Peter (62, bekannter Bluthochdruck) plötzlich über starken, drückenden Brustschmerz hinter dem Brustbein, kalten Schweiß und Ausstrahlung in den linken Arm. Wie reagierst du?',
              start: 'c1',
              meters: [
                { id: 'sicherheit', label: 'Patientensicherheit', init: 50, min: 0, max: 100, unit: '%' },
                { id: 'fachklarheit', label: 'Notfall-Kompetenz', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'c1',
                  text: 'Onkel Peter sagt blass und kaltschweißig: „Ach, das ist bestimmt nur Sodbrennen vom Essen, ich lege mich kurz hin, in einer Stunde geht es wieder.“ Wie entscheidest du sofort?',
                  choices: [
                    {
                      text: 'Sofort den Notruf **112** (bzw. 144 in der Schweiz) wählen! Starker Brustdruck, Kaltschweißigkeit und Ausstrahlung in den linken Arm sind klassische Warnzeichen für einen akuten Herzinfarkt — jede Minute zählt!',
                      next: 'c2_good',
                      score: 2,
                      feedback: 'Lebensrettend richtig! Bei Verdacht auf Herzinfarkt niemals abwarten und niemals selbst ins Krankenhaus fahren — sofort Rettungsdienst rufen.',
                      effects: { sicherheit: 30, fachklarheit: 25 },
                    },
                    {
                      text: '„Okay, leg dich erst mal eine Stunde ins Schlafzimmer und trink einen Tee — wenn es morgen noch wehtut, rufst du den Hausarzt an.“',
                      next: 'c2_bad',
                      score: 0,
                      feedback: 'Hochriskant! Wenn eine Koronararterie verschlossen ist, stirbt Herzmuskelgewebe Minute für Minute ab.',
                      effects: { sicherheit: -35, fachklarheit: -25 },
                    },
                  ],
                },
                {
                  id: 'c2_good',
                  text: 'Der Rettungsdienst ist unterwegs (Eintreffen in ~7 Minuten). Onkel Peter ist bei Bewusstsein, atmet etwas schwer und wirkt unruhig. Was tust du bis zum Eintreffen?',
                  choices: [
                    {
                      text: 'Oberkörper leicht erhöht und bequem lagern, enge Kleidung (Kragen/Gürtel) öffnen, ruhig bei ihm bleiben, ihn nicht anstrengen lassen und Atmung/Bewusstsein ständig im Blick behalten.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Vorbildliche Erste Hilfe! Oberkörperhochlagerung entlastet das Herz, Ruhe senkt den Sauerstoffbedarf des Herzmuskels.',
                      effects: { sicherheit: 20, fachklarheit: 25 },
                    },
                    {
                      text: 'Ihn zum Kreislauf-Anregen die Treppe auf und ab gehen lassen und schnell noch ein Glas kaltes Wasser mit viel Anstrengung trinken lassen.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Körperliche Anstrengung erhöht den Sauerstoffbedarf des ohnehin unterversorgten Herzmuskels gefährlich!',
                      effects: { sicherheit: -20, fachklarheit: -15 },
                    },
                  ],
                },
                {
                  id: 'c2_bad',
                  text: 'Nach 5 Minuten wird der Brustdruck noch stärker und Onkel Peter bekommt zusätzlich Atemnot. Wie handelst du jetzt sofort?',
                  choices: [
                    {
                      text: 'Keine Sekunde mehr warten: Sofort **112** (bzw. 144 CH) rufen, Oberkörper erhöht lagern, enge Kleidung lockern und bei ihm bleiben!',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Wichtige Korrektur — jetzt ist der Rettungsdienst alarmiert und das Herz durch ruhige Oberkörperhochlagerung entlastet.',
                      effects: { sicherheit: 25, fachklarheit: 20 },
                    },
                    {
                      text: 'Ihn selbst ins Auto setzen und versuchen, ihn durch den Berufsverkehr in die Praxis zu fahren.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Gefährlich: Bei einem plötzlichen Herzstillstand im Privat-PKW fehlen Defibrillator und Notarzt — immer den Rettungsdienst rufen!',
                      effects: { sicherheit: -20, fachklarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Hervorragend reagiert! Sofortiger Notruf, ruhige Oberkörperhochlagerung und lückenlose Beobachtung sind bei Herzinfarkt-Warnzeichen Goldstandard.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Lehre: Bei akutem Brustdruck + Kaltschweißigkeit sofort den Notruf alarmieren und das Herz körperlich komplett entlasten.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Bei Herzinfarkt-Verdacht gilt immer: Sofort Notruf 112 (144 CH), kein Abwarten, kein Selbstfahren! Probiere das Szenario gern noch einmal.',
                  choices: [],
                },
              ],
              hints: ['Akuter Brustdruck + Ausstrahlung + Kaltschweiß = Notfall (112 / 144 CH), Oberkörper hoch lagern, keine Anstrengung!'],
              explain: 'Anatomisches Wissen über die Koronararterien rettet im Ernstfall Leben, wenn man Warnzeichen sofort ernst nimmt.',
            },
          ],
        }),
      },

      /* ---------- Lektion 8 ---------- */
      {
        id: 'smed-l8',
        title: 'Lunge, Atemmechanik & Gasaustausch: Zwerchfell, Alveolen, Hämoglobin & Säure-Basen',
        goal: 'Die Unterdruck-Atemmechanik über das Zwerchfell verstehen, den passiven Gasaustausch in den Alveolen erklären und die Rolle von Hämoglobin und Atmung im Säure-Basen-Haushalt sicher anwenden.',
        set: makeSet('smed-l8-set', now, {
          kind: 'general',
          topic: 'Lunge, Atemmechanik, Gasaustausch, Hämoglobin & pH-Balance',
          intro: 'Rund 20.000-mal pro Tag atmest du ein und aus — fast immer ohne darüber nachzudenken. Doch deine Lunge hat keinen einzigen eigenen Muskel! Wie zieht sie also Luft an, und wie reguliert dein Atem sogar den pH-Wert deines Blutes?',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Das Unterdruck-Wunder & die 100 m² im Brustkorb',
            role: 'Atemphysiologie-Scout',
            setting: 'Wie passt eine Austauschfläche so groß wie eine ganze Drei-Zimmer-Wohnung in deinen Brustkorb — und warum wird einem bei zu schnellem Atmen schwindelig?',
            goal: 'Entschlüssle Zwerchfell-Mechanik, Alveolen-Diffusion, Hämoglobin und das $CO_2$-pH-Gleichgewicht.',
          },
          hook: {
            title: 'Erst überlegen: Kann sich die Lunge aus eigener Muskelkraft aufblasen?',
            text: 'Wenn du tief einatmest, weitet sich dein Brustkorb und Luft strömt in die Lungenflügel. Zieht die Lunge selbst an den Wänden — oder bewegt etwas anderes die Lunge?',
            analogy: 'Wie ein kleiner Luftballon in einer luftdichten Spritze: Ziehst du den Kolben nach unten, entsteht Unterdruck und der Ballon füllt sich ganz von selbst!',
            check: {
              type: 'choice',
              q: 'Was lässt beim ruhigen Einatmen tatsächlich Luft in die Lunge strömen?',
              options: [
                'Die Lunge besitzt kräftige eigene Skelettmuskeln, die sie aufblasen',
                'Das Zwerchfell zieht sich nach unten und erzeugt einen Unterdruck im Brustkorb, sodass die Lunge passiv folgt und Luft einsaugt',
                'Das Herz pumpt Luft aus dem Magen in die Bronchien',
              ],
              correct: 1,
              why: 'Genau! Die Lunge ist elastisch und folgt passiv dem Brustkorb und dem wichtigsten Atemmuskel: dem Zwerchfell (Diaphragma).',
            },
          },
          glossary: [
            { term: 'Zwerchfell (Diaphragma)', def: 'Kuppelförmige Muskel-Sehnen-Platte zwischen Brust- und Bauchraum; wichtigster Atemmuskel (flacht beim Einatmen ab).' },
            { term: 'Bronchien & Bronchiolen', def: 'Verzweigter Luftleitungsbaum von der knorpelgestützten Luftröhre (Trachea) bis in die feinsten Atemwege vor den Lungenbläschen.' },
            { term: 'Lungenbläschen (Alveolen)', def: 'Rund 300 Millionen winzige Bläschen am Ende der Bronchiolen mit insgesamt ca. 100 m² Fläche für den Gasaustausch.' },
            { term: 'Surfactant', def: 'Oberflächenaktiver Film innen in den Alveolen, der die Oberflächenspannung senkt und verhindert, dass die Bläschen beim Ausatmen zusammenkleben.' },
            { term: 'Hämoglobin (Hb)', def: 'Eisenhaltiger roter Blutfarbstoff in den Erythrozyten; jedes Molekül kann bis zu 4 Sauerstoffmoleküle (O₂) reversibel binden.' },
          ],
          bites: [
            {
              title: 'Atemwege & Unterdruck-Mechanik: Zwerchfell und Brustfell',
              text: 'Die eingeatmete Luft strömt durch **Nase/Rachen** (wird dort erwärmt, angefeuchtet und gefiltert) über den **Kehlkopf** in die durch Knorpelspangen stabilisierte **Luftröhre (Trachea)**, teilt sich in die beiden **Hauptbronchien** und verästelt sich wie ein umgedrehter Baum in immer feinere **Bronchiolen**. Die Lunge selbst hat keine Muskeln — sie klebt über einen dünnen Flüssigkeitsfilm (**Pleuraspalt / Brustfell**) an Brustwand und **Zwerchfell (Diaphragma)**:\n- **Einatmen (Inspiration, aktiv):** Zwerchfell spannt an und flacht ab (+ äußere Zwischenrippenmuskeln heben die Rippen) → Brustraum wird größer → **Unterdruck** entsteht → Luft strömt ein!\n- **Ausatmen (Exspiration, in Ruhe passiv):** Zwerchfell entspannt und wölbt sich kuppelförmig hoch → die elastische Lunge schnurrt wie ein Gummiband zusammen → Luft strömt aus.',
              analogy: 'Wie zwei nasse Glasplatten (Lungenfell & Rippenfell), die aneinander haften: Zieht man die äußere Platte weg, folgt die innere sofort mit.',
              takeaway: 'Einatmen ist aktive Muskelarbeit (vor allem Zwerchfell → Unterdruck), ruhiges Ausatmen ist passives elastisches Zurückfedern.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was passiert mit dem **Zwerchfell (Diaphragma)** beim **Einatmen**?',
                options: [
                  'Es entspannt sich und wölbt sich weit nach oben in den Brustkorb',
                  'Es zieht sich aktiv zusammen, flacht nach unten ab und vergrößert so den Brustraum',
                  'Es verschließt die Luftröhre luftdicht',
                ],
                correct: 1,
                why: 'Genau! Durch das Abflachen des Zwerchfells nach unten entsteht der Unterdruck, der frische Luft in die Lunge saugt.',
              },
            },
            {
              title: 'Gasaustausch in 300 Millionen Alveolen: Diffusion ohne Energieverbrauch',
              text: 'Am Ende der feinsten Bronchiolen hängen traubenförmig rund **300 Millionen Lungenbläschen (Alveolen)** — zusammen ergibt das eine hauchdünne Austauschfläche von ca. **80–100 m²** (ungefähr ein halbes Tennisplatz-Feld!). Ein spezieller Film (**Surfactant**) hält die winzigen Bläschen offen. Jede Alveole ist von einem dichten Netz aus Lungenkapillaren umsponnen; die **Blut-Luft-Schranke** ist weniger als 1 Mikrometer dünn! Der eigentliche Gasaustausch braucht **kein ATP**, sondern geschieht rein durch **passive Diffusion** entlang des Druckgefälles (Partialdruck):\n- **$O_2$** ist in der Alveole hoch und im ankommenden Venenblut niedrig → $O_2$ diffundiert blitzschnell **ins Blut**.\n- **$CO_2$** ist im ankommenden Blut hoch und in der Alveole niedrig → $CO_2$ diffundiert **in die Alveole** und wird abgeatmet.',
              analogy: 'Wie ein Spritzer Parfüm im Zimmer: Gase wandern ganz von selbst von dort, wo es eng ist (hoher Druck), dorthin, wo viel Platz ist (niedriger Druck).',
              takeaway: '300 Mio. Alveolen (~100 m²) + hauchdünne Schranke ermöglichen blitzschnelle passive Diffusion: $O_2$ ins Blut, $CO_2$ hinaus.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Für den Übergang von Sauerstoff aus den Alveolen in die Lungenkapillaren müssen die Zellen aktiv ATP verbrauchen, um jedes O₂-Molekül hinüberzupumpen.',
                answer: false,
                why: 'Falsch! Der Gasaustausch folgt dem Konzentrations-/Partialdruckgefälle rein passiv durch Diffusion — völlig ohne ATP-Verbrauch.',
              },
            },
            {
              title: 'Hämoglobin & Säure-Basen-Balance: Wie deine Lunge den Blut-pH steuert',
              text: 'Im Blut löst sich nur sehr wenig Sauerstoff frei im Wasser — über **98 %** binden an das **Eisen-Ion ($Fe^{2+}$)** im roten Blutfarbstoff **Hämoglobin** (4 $O_2$ pro Hämoglobin-Molekül; deshalb führt Eisenmangel zu Müdigkeit und Blutarmut!). Das Abfallgas **$CO_2$** dagegen reagiert im Blut mit Wasser zu **Kohlensäure** ($CO_2 + H_2O \\rightleftharpoons H_2CO_3 \\rightleftharpoons H^+ + HCO_3^-$). Genau deshalb ist deine Lunge ein Blitz-Regulator für den **Blut-pH** (strenger Normbereich: **7,35–7,45**, Mittelwert **7,40**!):\n- **Zu wenig Atmung (Hypoventilation):** $CO_2$ staut sich an → mehr $H^+$-Ionen → Blut wird **saurer** (respiratorische **Azidose**).\n- **Zu schnelles/tiefes Atmen (Hyperventilation):** Zu viel $CO_2$ wird abgeatmet → weniger $H^+$ → Blut wird **alkalischer** (respiratorische **Alkalose**), was Gefäße verengt und vorübergehend Schwindel und Kribbeln auslösen kann!\nÜbrigens: Der wichtigste **Atemantrieb** im gesunden Körper ist vor allem ein steigender **$CO_2$-Spiegel** im Blut — erst in zweiter Linie Sauerstoffmangel.',
              pitfall: 'Anders als viele vermuten, misst dein Atemzentrum im Hirnstamm im Alltag zuerst den **$CO_2$-Anstieg** (und pH-Abfall), um dich zum nächsten Atemzug zu bewegen!',
              takeaway: 'Hämoglobin (mit $Fe^{2+}$) transportiert $O_2$; über die $CO_2$-Abatmung hält die Lunge den Blut-pH präzise um 7,40.',
              check: {
                type: 'choice',
                q: 'Wie verändert sich der **Blut-pH**, wenn jemand in einer Stresssituation minutenlang stark **hyperventiliert** (übermäßig viel $CO_2$ abatmet)?',
                options: [
                  'Der pH-Wert steigt an — das Blut wird alkalischer (respiratorische Alkalose)',
                  'Der pH-Wert fällt stark ab — das Blut wird stark sauer',
                  'Der Blut-pH ist völlig unabhängig vom CO₂-Gehalt',
                ],
                correct: 0,
                why: 'Genau! Weniger $CO_2$ bedeutet weniger Kohlensäure ($H^+$) → der pH steigt über 7,45 an (respiratorische Alkalose). Ruhiges, langsames Ausatmen normalisiert das Gleichgewicht wieder.',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktives Atemmodell: Schalte zwischen Einatmen (O₂ ↓) und Ausatmen (CO₂ ↑) um und beobachte das Zwerchfell!',
              diagram: {
                type: 'preset',
                title: 'Atmung, Lunge & Zwerchfell',
                preset: 'atmung',
              },
            },
            {
              caption: 'Der gesamte Weg der Atemluft von der Nase bis zum Gasaustausch im Kapillarblut.',
              diagram: {
                type: 'flow',
                title: 'Weg der Atemluft durch die Atemwege',
                steps: [
                  'Nase & Rachen (Erwärmen & Filtern)',
                  'Kehlkopf & Luftröhre (Knorpelspangen)',
                  'Bronchien & Bronchiolen (Verzweigung)',
                  'Alveolen (~300 Mio. Lungenbläschen)',
                  'Diffusion: O₂ ins Blut ↔ CO₂ hinaus',
                ],
              },
            },
          ],
          example: {
            problem: 'Warum kann ein gesunder Mensch in Ruhe ca. **7 Liter Luft pro Minute** atmen (z. B. 14 Züge × 500 ml) — und was passiert chemisch im Blut, wenn er nach einem Sprint kurzzeitig stark $CO_2$ bildet?',
            steps: [
              'Atemminutenvolumen (AMV) berechnen: $AMV = \\text{Atemfrequenz} \\times \\text{Atemzugvolumen} = 14\\,/\\text{min} \\times 500\\,\\text{ml} = 7.000\\,\\text{ml/min} = 7{,}0\\,\\text{L/min}$.',
              'Stoffwechsel-Effekt beim Sprint erfassen: Die arbeitenden Muskeln produzieren viel $CO_2$ (und Milchsäure), wodurch im Blut mehr $H^+$-Ionen entstehen und der pH leicht zu sinken droht.',
              'Reaktion des Atemzentrums: Chemorezeptoren registrieren den steigenden $CO_2$-Druck und steigern sofort Atemfrequenz und Atemtiefe.',
              'Ergebnis: Das überschüssige $CO_2$ wird zügig abgeatmet, frisches $O_2$ gelangt ans Hämoglobin, und der Blut-pH bleibt sicher nahe 7,40!',
            ],
            answer: 'Ruhe-AMV ≈ 7 L/min; bei Belastung steigert das Atemzentrum über den $CO_2$-Reiz die Belüftung, um $O_2$ zu liefern und den pH-Wert stabil zu halten.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke im Atemmodell auf den **wichtigsten Atemmuskel**, der sich beim Einatmen nach unten abflacht und den Unterdruck erzeugt (**Zwerchfell**).',
              diagram: {
                type: 'preset',
                title: 'Atemmechanik erkennen',
                preset: 'atmung',
              },
              targetId: 'zwerchfell',
              hints: ['Schau ganz unten unter den beiden Lungenflügeln auf die gewölbte Muskelplatte.'],
              explain: 'Das Zwerchfell (Diaphragma) leistet den Hauptteil der ruhigen Einatemarbeit.',
            },
            {
              type: 'hotspot',
              afterBite: 1,
              prompt: 'Klicke im Atemmodell auf die vergrößerten **Lungenbläschen (Alveolen)**, an denen der Gasaustausch $O_2 \\leftrightarrow CO_2$ stattfindet.',
              diagram: {
                type: 'preset',
                title: 'Ort des Gasaustauschs',
                preset: 'atmung',
              },
              targetId: 'alveolen',
              hints: ['Suche rechts in der Grafik nach der Lupenansicht mit den kleinen traubenförmigen Bläschen.'],
              explain: 'Die rund 300 Millionen Alveolen bilden die riesige Austauschfläche für Sauerstoff und Kohlendioxid.',
            },
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die Stationen eines eingeatmeten Sauerstoffmoleküls von der Nase bis ans Hämoglobin in die richtige Reihenfolge.',
              items: [
                'Nase & Rachen (Luft wird erwärmt, befeuchtet und gereinigt)',
                'Kehlkopf & Luftröhre (Trachea)',
                'Hauptbronchien und feine Bronchiolen',
                'Lungenbläschen (Alveolen)',
                'Passive Diffusion durch die Blut-Luft-Schranke an das Hämoglobin der Erythrozyten',
              ],
              hints: ['Von den oberen Atemwegen über den Bronchialbaum bis in die Alveolen und ins Blut.'],
              explain: 'Nur der allerletzte Abschnitt (Alveolen) dient dem Gasaustausch — alle Wege davor sind reine Leitungs- und Reinigungswege.',
            },
            {
              type: 'tune',
              afterBite: 0,
              prompt: 'Atemphysiologie-Regler: Nach einem kurzen Schreck atmest du viel zu schnell und tief (`24/min × 600 ml = 14,4 L/min`). Beruhige Atemfrequenz (`AF`) und Atemzugvolumen (`AZV`) auf ein normales **Ruhe-Atemminutenvolumen von ca. 7,0 L/min**!',
              expr: '(AF * AZV) / 1000',
              vars: [
                { name: 'AF', label: 'Atemfrequenz', min: 6, max: 30, step: 1, init: 24, unit: '/min' },
                { name: 'AZV', label: 'Atemzugvolumen', min: 250, max: 800, step: 50, init: 600, unit: 'ml' },
              ],
              result: { label: 'Atemminutenvolumen (AMV)', unit: 'L/min' },
              plot: { xVar: 'AF' },
              goal: {
                kind: 'target',
                value: 7,
                tolerance: 0.6,
                claim: 'Erreiche ein ruhiges Ruhe-AMV von 7,0 ± 0,6 L/min (z. B. 14 Züge/min × 500 ml).',
              },
              hints: ['Probiere klassische Ruhewerte: AF = 14/min und AZV = 500 ml → 14 × 500 ÷ 1000 = 7,0 L/min!'],
              explain: 'Ruhige Atmung (~12–16 Züge/min × ~500 ml) hält $O_2$-Versorgung und $CO_2$-pH-Balance ideal im Gleichgewicht.',
            },
            {
              type: 'spotError',
              prompt: 'Finale: Entlarve die eine fachlich falsche Behauptung über Lunge, Gasaustausch und Säure-Basen-Haushalt!',
              steps: [
                'Beim Einatmen zieht sich das Zwerchfell nach unten, sodass die Lunge durch den entstehenden Unterdruck passiv Luft einsaugt.',
                'In den rund 300 Millionen Alveolen diffundiert O₂ entlang des Partialdruckgefälles passiv ins Blut und CO₂ in die Atemluft.',
                'Hämoglobin bindet Sauerstoff an seinem zentralen Eisen-Ion (Fe²⁺) in den roten Blutkörperchen.',
                'Wenn man stark hyperventiliert und sehr viel CO₂ abatmet, sinkt der Blut-pH dramatisch ab und das Blut übersäuert stark.',
              ],
              errorIndex: 3,
              fixes: [
                'Starkes Abatmen von CO₂ entfernt Säure (Kohlensäure) aus dem Blut — der Blut-pH steigt also an (respiratorische Alkalose), statt abzusinken!',
                'Das Zwerchfell bewegt sich beim Einatmen nach oben.',
                'Hämoglobin bindet Sauerstoff an Calcium-Ionen in den weißen Blutkörperchen.',
              ],
              correctFix: 0,
              hints: ['Merke: $CO_2$ + Wasser = Kohlensäure! Was passiert mit dem pH, wenn man viel Säure abatmet?'],
              explain: 'Weniger $CO_2$ = weniger Kohlensäure = höherer pH-Wert (Alkalose); zu viel $CO_2$ = mehr Kohlensäure = niedrigerer pH-Wert (Azidose).',
            },
          ],
        }),
      },
    ],
    test: makeSet('smed-st2-test', now, {
      kind: 'general',
      topic: 'Stufentest 2: Herz, Kreislauf & Atmung',
      intro: 'Prüfe dein Zusammenspiel aus Stufe 2: Herzkammern & Klappen, EKG & HZV, Kreislauf & Blutdruck sowie Lunge & Gasaustausch.',
      labs: [],
      tasks: [
        {
          type: 'hotspot',
          prompt: 'Klicke im Herzmodell auf die **Herzscheidewand (Septum)**, die sauerstoffarmes und sauerstoffreiches Blut streng trennt.',
          diagram: {
            type: 'preset',
            title: 'Herzanatomie – Stufentest',
            preset: 'herz',
          },
          targetId: 'scheidewand',
          hints: ['Die mittlere muskulöse Trennwand zwischen rechter und linker Herzhälfte.'],
          explain: 'Das Septum verhindert, dass venöses ($O_2$-armes) und arterielles ($O_2$-reiches) Blut sich mischen.',
        },
        {
          type: 'order',
          prompt: 'Bringe die elektrischen Stationen der Erregungsleitung im Herzen vom Start bis zur Kammermuskulatur in die richtige Reihenfolge.',
          items: [
            'Sinusknoten (primärer Schrittmacher)',
            'AV-Knoten (Verzögerung zur Kammerfüllung)',
            'His-Bündel',
            'Tawara-Schenkel',
            'Purkinje-Fasern',
          ],
          hints: ['Sinus → AV → His → Tawara → Purkinje.'],
        },
        {
          type: 'classify',
          prompt: 'Sortiere jede Struktur bzw. Aussage in **Herz & EKG**, **Kreislauf & Blut** oder **Atmung & Lunge**.',
          groups: ['Herz & EKG', 'Kreislauf & Blut', 'Atmung & Lunge'],
          items: [
            { text: 'QRS-Komplex zeigt die elektrische Erregung beider Herzkammern', group: 0 },
            { text: 'Lungenarterie führt O₂-armes Blut vom Herzen weg zur Lunge', group: 1 },
            { text: 'Surfactant verhindert das Zusammenkleben der ~300 Mio. Alveolen', group: 2 },
            { text: 'Koronararterien durchbluten den Herzmuskel vor allem in der Diastole', group: 0 },
            { text: 'Thrombozyten (Blutplättchen) starten bei Verletzungen die Blutstillung', group: 1 },
            { text: 'Zwerchfell flacht beim Einatmen ab und erzeugt Unterdruck im Brustkorb', group: 2 },
          ],
          hints: ['Ordne nach den drei großen Funktionssystemen der Stufe 2.'],
        },
        {
          type: 'estimate',
          prompt: 'Wo liegt der normale mittlere **pH-Wert des arteriellen menschlichen Blutes** (streng reguliert u. a. durch die Atmung)?',
          min: 6.8,
          max: 8.0,
          step: 0.05,
          unit: 'pH',
          answer: 7.4,
          tolerance: 0.1,
          hints: ['Ganz leicht basisch (alkalisch) — knapp über dem neutralen Punkt 7,0!'],
          explain: 'Der physiologische Blut-pH liegt eng zwischen 7,35 und 7,45 (Mittelwert 7,40).',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Herz, Blutdruck und Atmung sind fachlich korrekt?',
          options: [
            'Das Herzzeitvolumen berechnet sich aus Herzfrequenz mal Schlagvolumen (HZV = HF × SV) und beträgt in Ruhe etwa 5 L/min.',
            'Arterien führen Blut immer vom Herzen weg, Venen immer zum Herzen hin.',
            'Sauerstoff wird im Blut zu über 98 % an das Eisen-haltige Hämoglobin in den Erythrozyten gebunden.',
            'Beim ruhigen Einatmen drückt das Zwerchfell weit nach oben in den Brustkorb, um die Lunge zusammenzupressen.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe genau, in welche Richtung sich das Zwerchfell beim Einatmen bewegt!'],
        },
      ],
    }),
    project: {
      title: 'Stufen-Projekt 2: Reise eines Sauerstoffmoleküls — von der Nasenspitze bis zur Wadenmuskelzelle',
      brief: 'Verfasse ein präzises, anschauliches Reiseprotokoll eines einzelnen O₂-Moleküls von der eingeatmeten Luft bis in eine arbeitende Muskelzelle (und eines CO₂-Moleküls auf dem Rückweg). Verknüpfe alle 4 Lektionen aus Stufe 2!',
      steps: [
        'Atemmechanik & Einstieg: Erkläre, wie das Zwerchfell Unterdruck erzeugt und über welche Stationen (Nase → Luftröhre → Bronchien → Alveolen) das O₂-Molekül durch passive Diffusion ans Hämoglobin eines Erythrozyten gelangt.',
        'Lungenvenen & Linkes Herz: Beschreibe den exakten Weg durch Lungenvenen, linken Vorhof, Mitralklappe, linke Herzkammer und Aortenklappe — und ordne dabei Systole, Diastole sowie P-Welle und QRS-Komplex im EKG zu.',
        'Körperkreislauf & Blutdruck: Erkläre den Weg über Aorta, Arterien (Windkesselfunktion, typischer Blutdruck ~120/80 mmHg) bis in die hauchdünne Muskelkapillare.',
        'Rückweg des CO₂: Beschreibe den Rücktransport durch Beinvenen (Venenklappen + Muskelpumpe) über die rechte Herzhälfte (Trikuspidal- & Pulmonalklappe) und Lungenarterie zurück zur Alveole sowie die Bedeutung für den Blut-pH (~7,40).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Atemmechanik (Zwerchfell/Unterdruck), Atemwege, Alveolen-Diffusion & Hämoglobin korrekt', points: 3 },
        { criterion: 'Korrekte Abfolge durch linke Herzhälfte, Klappen, Systole/Diastole & EKG-Wellen', points: 3 },
        { criterion: 'Gefäßtypen (Arterien, Kapillaren, Venenklappen/Muskelpumpe) & Blutdruck richtig integriert', points: 2 },
        { criterion: 'Rückweg durch rechtes Herz/Lungenarterie & CO₂-Einfluss auf Blut-pH korrekt erklärt', points: 2 },
      ],
      solution:
        'Muster-Reiseprotokoll:\n1. Einatmen & Alveole: Das Zwerchfell zieht sich flach nach unten und erzeugt Unterdruck im Brustkorb. Das O₂-Molekül strömt über Nase, Rachen, Kehlkopf, Luftröhre, Bronchien und Bronchiolen in eine Alveole. Durch passive Diffusion überwindet es die dünne Blut-Luft-Schranke und bindet ans Fe²⁺ des Hämoglobins in einem Erythrozyten.\n2. Linkes Herz & EKG: Über die Lungenvenen gelangt der Erythrozyt in den linken Vorhof. In der Diastole (Vorhoferregung = P-Welle) fließt er durch die Mitralklappe in die linke Kammer. Mit dem QRS-Komplex startet die Systole: Die Mitralklappe schließt (1. Herzton), die Aortenklappe öffnet sich, und die muskelstarke linke Kammer wirft das Blut mit ~120 mmHg in die Aorta aus.\n3. Körperkreislauf: Elastische Arterien (Windkesselfunktion) leiten das Blut pulsierend in die Beine bis in eine einschichtige Muskelkapillare, wo O₂ in die Muskelzelle diffundiert.\n4. Rückweg (CO₂): Gleichzeitig nimmt das Blut CO₂ auf. Dank Venenklappen und Wadenmuskelpumpe fließt es durch die untere Hohlvene in den rechten Vorhof, über die Trikuspidalklappe in die rechte Kammer und über die Pulmonalklappe durch die Lungenarterie (O₂-arm!) zur Lunge. Dort diffundiert CO₂ in die Alveole und wird ausgeatmet — so bleibt der Blut-pH stabil um 7,40.',
    },
  };

  /* ============================================================================
     STUFE 3: VERDAUUNG, STOFFWECHSEL & NIEREN
     ============================================================================ */

  const s3: Stage = {
    id: 'smed-st3',
    name: 'Stufe 3: Verdauung, Stoffwechsel & Nieren',
    goal: 'Den Weg der Nahrung und die Schlüssel-Enzyme sicher kennen, das Zusammenspiel von Leber, Galle und Bauchspeicheldrüse (Insulin/Glukagon) verstehen, aerobe vs. anaerobe Zellatmung bilanzieren sowie Nierenfiltration, Elektrolyte, ADH und RAAS anwenden.',
    sheet: `# Medizin, Anatomie & Gesundheit Stufe 3 – Spickzettel

- **Verdauungstrakt & Enzyme (Schlüssel-Schloss-Prinzip):**
  - **Mund:** Zerkleinern + **Speichel-Amylase** startet Kohlenhydratspaltung (Stärke → Maltose). **Peristaltik** (wellenförmige Muskelbewegung) schiebt Nahrung über die Speiseröhre weiter.
  - **Magen:** **Salzsäure ($HCl$, pH ~1,5–2)** tötet Keime, entfaltet Proteine und aktiviert **Pepsinogen → Pepsin** (Eiweißspaltung). Eine dicke **Schleimschicht** schützt die Magenwand vor Selbstverdauung.
  - **Dünndarm (Zwölffinger-, Leer-, Krummdarm):** Hauptort von Verdauung und **Resorption** (Nährstoffaufnahme). **Falten + Darmzotten + Mikrovilli** vergrößern die innere Oberfläche enorm! **Lipase** spaltet Fette (→ Fettsäuren + Glycerin), **Trypsin** spaltet Proteine (→ Aminosäuren), **Pankreas-Amylase** spaltet Stärke (→ Glukose).
  - **Dickdarm (Kolon):** Entzieht dem Restbrei **Wasser & Elektrolyte** und beherbergt das wertvolle **Darmmikrobiom**.
- **Leber, Galle & Bauchspeicheldrüse (Pankreas):**
  - **Leber (Hepar):** Empfängt über die **Pfortader** das nährstoffreiche Darmblut zuerst! Aufgaben: **Entgiftung** (Alkohol, Medikamente, Ammoniak → Harnstoff), **Glykogenspeicher**, **Gallenproduktion**, **Eiweißsynthese** (Gerinnungsfaktoren, Albumin).
  - **Galle:** In der **Leber gebildet**, in der **Gallenblase** gespeichert/eingedickt. **Gallensäuren** sind *keine* Enzyme — sie **emulgieren** Fette in winzige Tröpfchen (wie Spülmittel), damit Lipase angreifen kann!
  - **Bauchspeicheldrüse:** **Exokrin** (Verdauungsenzyme + Bicarbonat zur Neutralisierung der Magensäure) und **endokrin** (Langerhans-Inseln): **Insulin** (Betazellen, nach dem Essen → Glukose in Zellen → **Blutzucker sinkt**) vs. **Glukagon** (Alphazellen, beim Fasten → Leberglykogen abbauen → **Blutzucker steigt**).
- **Energiestoffwechsel & Zellatmung:**
  - **1. Glykolyse** (Zytoplasma, ohne $O_2$): Glukose → 2 Pyruvat + **2 ATP**.
  - **2. Pyruvat-Oxidation & 3. Citratzyklus** (Mitochondrien-Matrix): liefert $CO_2$ + Elektronenträger ($NADH, FADH_2$) + 2 ATP.
  - **4. Atmungskette** (innere Mitochondrienmembran, braucht **$O_2$**!): liefert ~**26–28 ATP** → gesamt **~30–32 ATP pro Glukose**!
  - **Anaerob (ohne genug $O_2$, z. B. Sprint):** Schnell, aber nur **2 ATP/Glukose** + **Laktat** (kein Gift, wird u. a. in der Leber im Cori-Zyklus wiederverwertet).
- **Nieren, Nephron & Wasserhaushalt:**
  - ~1 Mio. **Nephrone** pro Niere. Im **Glomerulus** werden ca. **120 ml/min** (**GFR**) ≈ **180 Liter Primärharn pro Tag** abgefiltert (Blutzellen & große Proteine bleiben zurück!).
  - Im **Tubulussystem** (proximaler Tubulus, Henle-Schleife, distaler Tubulus, Sammelrohr) werden **~99 % des Wassers**, Glukose und wichtige **Elektrolyte ($Na^+, K^+$)** rückresorbiert → nur **~1,5 Liter Endharn/Tag**.
  - **ADH (Vasopressin):** Öffnet Wasserkanäle (**Aquaporine**) im Sammelrohr → Körper spart Wasser, Urin wird konzentriert.
  - **RAAS (Renin-Angiotensin-Aldosteron-System):** Bei Blutdruck- oder Volumenabfall setzt die Niere **Renin** frei → **Angiotensin II** verengt Gefäße & regt **Aldosteron** an → mehr $Na^+$- und Wasserrückhaltung → Blutdruck steigt wieder an.`,
    lessons: [
      /* ---------- Lektion 9 ---------- */
      {
        id: 'smed-l9',
        title: 'Verdauungstrakt & Enzyme: Mund bis Dickdarm, Magensäure, Enzyme & Darmzotten',
        goal: 'Alle Stationen des Verdauungstrakts benennen, Amylase, Pepsin und Lipase ihren Nährstoffen zuordnen und das Oberflächenprinzip der Dünndarmzotten verstehen.',
        set: makeSet('smed-l9-set', now, {
          kind: 'general',
          topic: 'Verdauungstrakt, Verdauungsenzyme & Dünndarm-Resorption',
          intro: 'Ein Stück Brot, ein Löffel Olivenöl oder ein Stück Käse können nicht einfach so in dein Blut wandern — die Moleküle sind viel zu groß! Begleite deine Nahrung auf ihrer rund 7 Meter langen chemischen Zerlegungsreise vom Mund bis zum Dickdarm.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Die 7-Meter-Chemiefabrik: Vom Bissen ins Blut',
            role: 'Verdauungs-Lotse',
            setting: 'Warum schmeckt trockenes Brot nach langem Kauen plötzlich süßlich, weshalb verdaut der saure Magen sich nicht selbst — und wo verschwindet eigentlich das ganze Wasser?',
            goal: 'Ordne die Stationen der Verdauung, verbinde jedes Schlüssel-Enzym mit seinem Zielstoff und erkläre die Resorption im Dünndarm.',
          },
          hook: {
            title: 'Erst ausprobieren (im Kopf): Warum wird ungesüßtes Brot beim langen Kauen süß?',
            text: 'Kaust du ein Stück ungesüßtes Weißbrot oder eine Kartoffel sehr lange gründlich durch, merkst du nach etwa einer halben Minute einen deutlich **süßlichen Geschmack** im Mund. Was ist da chemisch passiert?',
            analogy: 'Wie eine Schere, die eine lange, geschmacklose Perlenkette (Stärke) in kurze, süße Zweier-Perlen (Malzzucker) zerschneidet!',
            check: {
              type: 'choice',
              q: 'Welches Enzym im Speichel startet bereits im Mund die Zerlegung von Stärke in süße Zuckerbausteine?',
              options: [
                'Speichel-Amylase',
                'Pepsin',
                'Salzsäure',
              ],
              correct: 0,
              why: 'Genau! Die Speichel-Amylase spaltet lange Stärkeketten (Polysaccharide) schon beim Kauen in kürzere, süß schmeckende Zucker (Maltose).',
            },
          },
          glossary: [
            { term: 'Peristaltik', def: 'Wellenförmige, unwillkürliche Kontraktionsbewegung der glatten Muskulatur, die Nahrung von der Speiseröhre bis zum Enddarm vorwärtsschiebt.' },
            { term: 'Enzyme (Biokatalysatoren)', def: 'Hochspezialisierte Eiweiße, die nach dem Schlüssel-Schloss-Prinzip genau eine Nährstoffklasse spalten (z. B. Amylase, Pepsin, Lipase).' },
            { term: 'Pepsin', def: 'Eiweißspaltendes Enzym im Magen; wird als harmlose Vorstufe (Pepsinogen) abgegeben und erst durch saure Magensäure (pH ~2) aktiviert.' },
            { term: 'Lipase', def: 'Fettspaltendes Enzym (v. a. aus der Bauchspeicheldrüse), das Nahrungsfette im Dünndarm in Fettsäuren und Glycerin zerlegt.' },
            { term: 'Darmzotten & Mikrovilli', def: 'Millionen fingerförmige Ausstülpungen der Dünndarmschleimhaut samt winzigem Bürstensaum — vergrößern die Aufnahmefläche um ein Vielfaches.' },
            { term: 'Resorption', def: 'Aufnahme der fertig zerlegten, kleinsten Nährstoffbausteine (Glukose, Aminosäuren, Fettsäuren) durch die Darmwand in Blut und Lymphe.' },
          ],
          bites: [
            {
              title: 'Mund, Speiseröhre & Magen: Mechanik, Peristaltik & Säure-Schutzschild',
              text: 'Die Verdauung beginnt im **Mund**: Zähne vergrößern die Angriffsfläche mechanisch, und **Speichel-Amylase** startet die Stärkespaltung. Beim Schlucken verschließt der **Kehldeckel (Epiglottis)** blitzschnell die Luftröhre, und wellenförmige **Peristaltik** der glatten Muskulatur schiebt den Bissen durch die **Speiseröhre** in den **Magen** (selbst im Kopfstand!). Im Magen produzieren Belegzellen extrem saure **Salzsäure ($HCl$, pH ~1,5–2)**: Sie tötet verschluckte Bakterien ab, entfaltet Eiweiße und aktiviert die harmlose Vorstufe Pepsinogen zum aktiven **Pepsin**. Warum verdaut sich der Magen nicht selbst? Weil seine Drüsen eine dicke, bicarbonatreiche **Schleimschicht** als Schutzschild darüberlegen!',
              analogy: 'Der Magen ist ein Säure-Kessel mit eingebauter Teflon-Schleimbeschichtung — wird dieser Schutz (z. B. durch bestimmte Schmerzmittel oder Bakterien wie Helicobacter pylori) löchrig, droht eine Magenschleimhautentzündung.',
              takeaway: 'Mund zerkleinert + startet Stärke-Abbau; Magen desinfiziert mit Salzsäure (pH ~2) und startet per Pepsin die Eiweißverdauung.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was schützt die innere Magenwand vor der extrem starken eigenen Salzsäure (pH ~1,5–2) und dem Enzym Pepsin?',
                options: [
                  'Eine dicke, zähe Schleimschicht (Muzine mit neutralisierendem Bicarbonat)',
                  'Eine verhornte Schicht wie an den Fußsohlen',
                  'Die Magensäure wird erst im Dickdarm gebildet',
                ],
                correct: 0,
                why: 'Genau! Die bicarbonathaltige Schleimschicht neutralisiert die Säure direkt an der Zelloberfläche und bewahrt die Magenwand vor Selbstverdauung.',
              },
            },
            {
              title: 'Die drei Haupt-Enzyme: Jedes knackt genau eine Nährstoffklasse',
              text: 'Verdauungsenzyme arbeiten nach dem strengen **Schlüssel-Schloss-Prinzip** — jedes Enzym spaltet nur seinen passenden Makronährstoff in resorbierbare Einzelbausteine:\n- **Kohlenhydrate (Stärke):** **Amylase** (Speichel & Bauchspeicheldrüse) + Dünndarm-Enzyme zerlegen Stärke in **Einfachzucker (z. B. Glukose)**.\n- **Eiweiße (Proteine):** **Pepsin** (im sauren Magen) sowie **Trypsin** & andere Proteasen (im leicht alkalischen Dünndarm) zerlegen lange Proteinketten in einzelne **Aminosäuren**.\n- **Fette (Lipide):** **Lipase** (vor allem aus der Bauchspeicheldrüse im Dünndarm, unterstützt von Gallensäuren!) spaltet Fette in **Fettsäuren und Glycerin**.',
              analogy: 'Wie drei Spezial-Werkzeuge in einer Werkstatt: Eine Holz-Säge (Amylase), eine Metall-Schere (Pepsin/Trypsin) und ein Fett-Löser (Lipase) — keines kann die Arbeit des anderen übernehmen.',
              takeaway: 'Amylase → Zucker, Pepsin/Trypsin → Aminosäuren, Lipase → Fettsäuren + Glycerin: Nur diese kleinsten Bausteine passen durch die Darmwand!',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Nahrungsfette werden im Dünndarm vor allem durch das Enzym {{1}} in Fettsäuren und Glycerin gespalten.',
                answer: ['Lipase', 'Pankreaslipase'],
                options: ['Amylase', 'Pepsin', 'Lipase', 'Hämoglobin'],
                why: 'Von griechisch „lípos“ (Fett): Lipasen spalten Fette (Lipide) in resorbierbare Fettsäuren und Glycerin.',
              },
            },
            {
              title: 'Dünndarm (Resorptionswunder) & Dickdarm (Wasser-Recycling & Mikrobiom)',
              text: 'Der rund **4–5 Meter lange Dünndarm** (Zwölffingerdarm, Leerdarm, Krummdarm) ist der eigentliche Star der Nährstoffaufnahme (**Resorption**)! Damit möglichst viele Nährstoffe blitzschnell ins Blut gelangen, vergrößert er seine innere Oberfläche auf drei Ebenen zugleich: **Ringfalten → Millionen fingerförmige Darmzotten → winzige Mikrovilli (Bürstensaum)** auf jeder einzelnen Zelle (insgesamt rund **30–40 m²** effektive Resorptionsfläche — so groß wie ein kleines Apartment!). Glukose und Aminosäuren gehen direkt ins Blut (zur Leber), langkettige Fette in die Darm-Lymphe. Was unverdaulich bleibt (z. B. Ballaststoffe) und viel Flüssigkeit, wandert weiter in den **Dickdarm (Kolon)**: Er holt **Wasser und Elektrolyte** zurück, dickt den Stuhl ein und beherbergt Billionen nützlicher Bakterien (**Darmmikrobiom**), die Ballaststoffe zu wertvollen kurzkettigen Fettsäuren und Vitamin K verarbeiten.',
              pitfall: 'Viele denken, der **Magen** nehme die meisten Nährstoffe ins Blut auf — tatsächlich ist der Magen vor allem Speicher, Mischer und Säure-Vorbereiter; über **90 % der Nährstoffaufnahme** leistet der **Dünndarm**!',
              takeaway: 'Dünndarm = maximale Oberfläche (Falten + Zotten + Mikrovilli) für Nährstoff-Resorption; Dickdarm = Wasser-Rückgewinnung & Mikrobiom.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Der Großteil der Nährstoffe aus unserer Nahrung wird nicht im Magen, sondern über die stark vergrößerte Zotten-Oberfläche des Dünndarms ins Blut aufgenommen.',
                answer: true,
                why: 'Richtig! Im Magen werden fast keine Nährstoffe resorbiert (Ausnahme u. a. etwas Alkohol); der Dünndarm übernimmt fast die gesamte Resorption.',
              },
            },
          ],
          figures: [
            {
              caption: 'Der Weg des Speisebreis durch die fünf Hauptstationen des Verdauungstrakts.',
              diagram: {
                type: 'flow',
                title: 'Stationen des menschlichen Verdauungstrakts',
                steps: [
                  'Mund (Kauen + Speichel-Amylase)',
                  'Speiseröhre (Peristaltik)',
                  'Magen (Salzsäure pH ~2 + Pepsin)',
                  'Dünndarm (Enzyme + Zotten-Resorption)',
                  'Dickdarm (Wasser-Entzug + Mikrobiom)',
                ],
              },
            },
            {
              caption: 'Übersicht der vier wichtigsten Verdauungsenzyme nach Zielnährstoff und Wirkungsort.',
              diagram: {
                type: 'table',
                title: 'Schlüssel-Enzyme der Verdauung',
                headers: ['Enzym', 'Wirkungsort', 'Spaltet …', 'Endbausteine'],
                rows: [
                  ['Amylase', 'Mund & Dünndarm', 'Stärke (Kohlenhydrate)', 'Einfachzucker (Glukose)'],
                  ['Pepsin', 'Magen (sauer)', 'Eiweiße (Proteine)', 'Kürzere Peptidketten'],
                  ['Trypsin', 'Dünndarm (alkalisch)', 'Peptide / Eiweiße', 'Aminosäuren'],
                  ['Lipase', 'Dünndarm', 'Fette (Triglyceride)', 'Fettsäuren & Glycerin'],
                ],
              },
            },
            {
              caption: 'Lage von Magen, Leber und Darm im menschlichen Rumpf.',
              diagram: {
                type: 'preset',
                title: 'Verdauungsorgane im Überblick',
                preset: 'anatomie',
                highlight: 'magen',
              },
            },
          ],
          example: {
            problem: 'Du isst ein Vollkornbrot (Stärke + Ballaststoffe) mit Butter (Fett) und Käse (Eiweiß + Fett). Beschreibe knapp, wo und durch welche Enzyme jeder Makronährstoff zerlegt und aufgenommen wird!',
            steps: [
              'Stärke im Brot: Schon im **Mund** beginnt die **Speichel-Amylase** mit der Spaltung; im **Dünndarm** vollenden Pankreas-Amylase und Bürstensaum-Enzyme den Abbau zu **Glukose**, die über Darmzotten ins Blut geht.',
              'Eiweiß im Käse: Im **Magen** entfaltet **Salzsäure** die Proteine und **Pepsin** schneidet sie vor; im **Dünndarm** zerlegen **Trypsin** und Peptidasen sie bis zu einzelnen **Aminosäuren**.',
              'Fett in Butter & Käse: Im **Zwölffingerdarm (Dünndarm)** zerteilen Gallensäuren das Fett in feine Tröpfchen, und **Lipase** spaltet es in **Fettsäuren und Glycerin**.',
              'Ballaststoffe im Vollkornbrot: Menschliche Enzyme können sie nicht spalten — sie wandern in den **Dickdarm**, fördern die Darmbewegung und dienen dem **Mikrobiom** als wertvolles Futter.',
            ],
            answer: 'Stärke → Amylase (Mund/Dünndarm); Eiweiß → Pepsin (Magen) + Trypsin (Dünndarm); Fett → Galle + Lipase (Dünndarm); Ballaststoffe → Dickdarm-Mikrobiom.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die **5 Stationen** eines Bissens auf seinem Weg durch den Verdauungstrakt in die richtige Reihenfolge.',
              items: [
                'Mundhöhle (mechanisches Kauen & Speichel-Amylase)',
                'Speiseröhre (aktiver Weitertransport durch Peristaltik)',
                'Magen (Durchmischung mit Salzsäure & Pepsin)',
                'Dünndarm (Hauptverdauung & Resorption über Darmzotten)',
                'Dickdarm (Rückgewinnung von Wasser & Elektrolyten)',
              ],
              hints: ['Vom Mund abwärts: Mund → Speiseröhre → Magen → Dünndarm → Dickdarm.'],
              explain: 'Jede Station hat ihr eigenes chemisches Milieu (neutral im Mund, stark sauer im Magen, leicht alkalisch im Dünndarm).',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verbinde jedes Verdauungsenzym genau mit der Nährstoffklasse, die es spaltet!',
              nodes: [
                { id: 'amylase', label: 'Amylase', role: 'Enzym' },
                { id: 'pepsin', label: 'Pepsin', role: 'Enzym' },
                { id: 'lipase', label: 'Lipase', role: 'Enzym' },
                { id: 'kh', label: 'Stärke (Kohlenhydrate)', role: 'Nährstoff' },
                { id: 'prot', label: 'Eiweiße (Proteine)', role: 'Nährstoff' },
                { id: 'fett', label: 'Fette (Lipide)', role: 'Nährstoff' },
              ],
              edgeKinds: [{ id: 'spaltet', label: 'spaltet', tone: 'teal' }],
              expected: [
                { from: 'amylase', to: 'kh', kind: 'spaltet' },
                { from: 'pepsin', to: 'prot', kind: 'spaltet' },
                { from: 'lipase', to: 'fett', kind: 'spaltet' },
              ],
              hints: ['Amylase = Stärke (Brot schmeckt süß); Pepsin = Protein im Magen; Lipase = Lipide (Fette).'],
              explain: 'Diese drei Enzymfamilien übernehmen die chemische Zerlegung aller drei Makronährstoffe.',
            },
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke in der Körper-Anatomie auf den **Darm**, in dessen Dünndarmzotten über 90 % der Nährstoffe ins Blut aufgenommen werden.',
              diagram: {
                type: 'preset',
                title: 'Verdauungsorgane lokalisieren',
                preset: 'anatomie',
              },
              targetId: 'darm',
              hints: ['Schau im unteren Bauchraum auf die gewundenen Darmschlingen.'],
              explain: 'Dünndarm (Nährstoffaufnahme) und Dickdarm (Wasserentzug) füllen den Großteil des Unterbauchs aus.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              prompt: 'Ergänze die vier Kernbegriffe der Verdauungsphysiologie.',
              text: 'Die wellenförmige Muskelbewegung, die Speisebrei vorwärtsschiebt, heißt {{1}}. Im Magen tötet {{2}} Krankheitserreger ab. Die riesige Aufnahmefläche im Dünndarm entsteht durch Falten, {{3}} und Mikrovilli, während der {{4}} vor allem Wasser zurückgewinnt.',
              gaps: [['Peristaltik'], ['Salzsäure', 'Magensäure', 'HCl'], ['Darmzotten', 'Zotten'], ['Dickdarm', 'Kolon']],
              distractors: ['Sinusknoten', 'Alveolen'],
              hints: ['1: Transportwelle der glatten Muskulatur; 2: pH ~1,5–2; 3: fingerförmige Ausstülpungen; 4: letzter großer Darmabschnitt.'],
              explain: 'Peristaltik, Magensäure, Darmzotten und Dickdarm arbeiten als perfekt abgestimmte Verdauungskette zusammen.',
            },
            {
              type: 'spotError',
              prompt: 'Finale: Finde den fachlichen Fehler in diesen vier Aussagen zur Verdauung!',
              steps: [
                'Speichel-Amylase startet bereits beim Kauen im Mund den Abbau von Stärke zu kürzeren Zuckern.',
                'Im Magen schützt eine bicarbonatreiche Schleimschicht die Magenwand vor der eigenen Salzsäure und vor Pepsin.',
                'Fast alle Nährstoffe aus unserer Nahrung werden direkt über die dicke Magenwand ins Blut aufgenommen, während der Dünndarm nur noch Wasser abgibt.',
                'Im Dickdarm werden Wasser und Elektrolyte rückresorbiert, und das Darmmikrobiom verwertet Ballaststoffe.',
              ],
              errorIndex: 2,
              fixes: [
                'Über 90 % der Nährstoff-Resorption findet erst im Dünndarm über dessen riesige Zotten- und Mikrovilli-Oberfläche statt — nicht im Magen!',
                'Speichel-Amylase spaltet im Mund ausschließlich Fette.',
                'Der Dickdarm enthält keine Bakterien.',
              ],
              correctFix: 0,
              hints: ['Prüfe, welches Organ wirklich die Hauptarbeit bei der Nährstoffaufnahme leistet!'],
              explain: 'Der Magen bereitet die Nahrung mechanisch und chemisch vor; erst der Dünndarm ist für die eigentliche Nährstoff-Resorption gebaut.',
            },
          ],
        }),
      },

      /* ---------- Lektion 10 ---------- */
      {
        id: 'smed-l10',
        title: 'Leber, Galle & Bauchspeicheldrüse: Entgiftung, Glykogen, Insulin & Glukagon',
        goal: 'Die zentralen Stoffwechsel- und Entgiftungsfunktionen der Leber kennen, die physikalische Wirkung der Galle von Enzymen abgrenzen und die Blutzucker-Regulation über Insulin und Glukagon erklären.',
        set: makeSet('smed-l10-set', now, {
          kind: 'general',
          topic: 'Leber, Galle, Bauchspeicheldrüse & Blutzuckerregulation',
          intro: 'Alles, was dein Dünndarm ins Blut aufnimmt, fließt zuerst durch eine einzige zentrale Zollstation: deine Leber! Und direkt nebenan steuert die Bauchspeicheldrüse mit zwei Gegenspieler-Hormonen deinen Blutzucker auf das Milligramm genau.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Stoffwechsel-Zentrale Oberbauch: Zollstation & Blutzucker-Waage',
            role: 'Stoffwechsel-Coach',
            setting: 'Nach einem Teller Pasta steigt dein Blutzucker an — fünf Stunden später bist du im Training nüchtern, und dein Gehirn bekommt trotzdem konstant Glukose. Wie gelingt das?',
            goal: 'Ordne Leber, Gallenblase und Pankreas sauber zu und beherrsche das Gegenspieler-Prinzip von Insulin und Glukagon.',
          },
          glossary: [
            { term: 'Pfortader (Vena portae)', def: 'Große Sammelvene, die das nährstoffreiche (aber sauerstoffarme) Blut aus Magen und Darm direkt zur Prüfung in die Leber leitet.' },
            { term: 'Glykogen', def: 'Verzweigte Speicherform von Traubenzucker (Glukose) in Leber und Skelettmuskeln — schnell abrufbarer Energiepuffer.' },
            { term: 'Gallensäuren (Emulgierung)', def: 'In der Leber gebildete fettlösliche „Spülmittel-Moleküle“, die große Fetttropfen im Dünndarm in winzige Tröpfchen zerteilen (kein Enzym!).' },
            { term: 'Insulin', def: 'Blutzuckersenkendes Hormon aus den Betazellen der Bauchspeicheldrüse; wirkt wie ein Schlüssel, der Körperzellen für Glukose öffnet.' },
            { term: 'Glukagon', def: 'Blutzuckersteigerndes Gegenspieler-Hormon aus den Alphazellen der Bauchspeicheldrüse; lässt die Leber gespeichertes Glykogen als Glukose freisetzen.' },
          ],
          bites: [
            {
              title: 'Die Leber (Hepar): Das größte Stoffwechsel- und Entgiftungslabor',
              text: 'Die rund **1,5 kg** schwere **Leber** im rechten Oberbauch hat eine einzigartige Gefäßversorgung: Über die **Pfortader** erhält sie zuerst das gesamte nährstoffreiche Blut aus dem Verdauungstrakt (First-Pass-Effekt!). So schützt sie den restlichen Körper und erledigt vier lebenswichtige Aufgaben zugleich:\n1. **Entgiftung:** Baut Alkohol, Medikamente und giftiges **Ammoniak** (aus Eiweißabbau) zu wasserlöslichem **Harnstoff** um, den die Nieren ausscheiden.\n2. **Glykogenspeicher:** Speichert überschüssige Glukose nach dem Essen als **Glykogen** und gibt sie in Fastenphasen wieder ins Blut ab.\n3. **Gallenproduktion:** Produziert täglich rund **0,5–0,8 Liter Gallenflüssigkeit** für die Fettverdauung.\n4. **Eiweiß-Fabrik:** Stellt lebenswichtige **Blutgerinnungsfaktoren** und **Albumin** (hält Wasser in den Blutgefäßen) her.',
              analogy: 'Die Leber ist gleichzeitig Zollkontrolle, Kläranlage, Vorratskammer und chemische Großfabrik für den gesamten Körper!',
              takeaway: 'Die Leber prüft das Darmblut über die Pfortader zuerst: Sie entgiftet, puffert Blutzucker (Glykogen), bildet Galle und baut Bluteiweiße.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Über welches besondere Blutgefäß gelangt das nährstoffreiche Blut aus dem Dünndarm direkt zur ersten Verarbeitung in die Leber?',
                options: [
                  'Über die Lungenarterie',
                  'Über die Pfortader (Vena portae)',
                  'Über die Aortenklappe',
                ],
                correct: 1,
                why: 'Genau! Die Pfortader sammelt das venöse Blut der Verdauungsorgane und führt es durch die Leber, bevor es in den großen Kreislauf gelangt.',
              },
            },
            {
              title: 'Galle & Gallenblase: Das biologische Spülmittel (kein Enzym!)',
              text: 'Ein häufiger Irrtum in Prüfungen: Die **Gallenblase** stellt die Galle **nicht** selbst her! Die **Leber** produziert die Gallenflüssigkeit laufend; die kleine birnenförmige **Gallenblase** unter der Leber dient lediglich als **Speicher- und Eindickungsbeutel**, der sich bei einer fettreichen Mahlzeit in den Zwölffingerdarm entleert. Und genauso wichtig: **Gallensäuren sind keine Enzyme!** Sie spalten keine chemischen Bindungen, sondern **emulgieren** große, wasserabweisende Fetttropfen mechanisch-physikalisch in Millionen mikroskopisch kleine Fetttröpfchen — genau wie Spülmittel in einer fettigen Bratpfanne. Erst dadurch erhält das Enzym **Lipase** genug Angriffsfläche!',
              contrast: {
                myth: '„Die Gallenblase produziert das Enzym Galle, das Fette chemisch verdaut.“',
                reality: 'Die **Leber** bildet die Galle, die **Gallenblase** speichert sie nur — und Gallensäuren sind **Emulgatoren (keine Enzyme)**, die das Fett für die **Lipase** vorbereiten!',
                why: 'Deshalb können Menschen nach einer Gallenblasen-Entfernung weiterleben: Die Leber liefert weiterhin Galle, nur weniger gut „auf Vorrat“ bei sehr fetten Mahlzeiten.',
              },
              takeaway: 'Leber bildet Galle, Gallenblase speichert sie — Gallensäuren emulgieren Fette wie Spülmittel, damit Lipase sie spalten kann.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Gallensäuren sind echte Verdauungsenzyme, die in der Gallenblase neu hergestellt werden.',
                answer: false,
                why: 'Doppelt falsch! Galle wird in der Leber gebildet (in der Gallenblase nur gespeichert), und Gallensäuren wirken physikalisch als Emulgatoren, nicht als Enzyme.',
              },
            },
            {
              title: 'Die doppelte Bauchspeicheldrüse: Verdauungssaft + Insulin/Glukagon-Waage',
              text: 'Die **Bauchspeicheldrüse (Pankreas)** liegt quer hinter dem Magen und erfüllt **zwei völlig getrennte Aufgaben**:\n- **Exokriner Teil (~98 %, gibt in den Darm ab):** Produziert täglich ~1,5 Liter Verdauungssaft mit **Amylase, Trypsin, Lipase** und basischem **Bicarbonat**, das die scharfe Magensäure im Zwölffingerdarm sofort neutralisiert!\n- **Endokriner Teil (~2 %, Langerhans-Inseln, gibt Hormone ins Blut ab):** Steuert den **Blutzucker** (Nüchtern-Norm ca. **70–100 mg/dL** bzw. 3,9–5,6 mmol/L) über ein präzises **Gegenspieler-Paar**:\n  - **Insulin** (aus **Betazellen**, nach dem Essen): Öffnet Muskel-, Fett- und Leberzellen für Glukose und fördert den Glykogenaufbau → **Blutzucker sinkt**! (Fehlt Insulin oder reagieren Zellen unempfindlich → **Diabetes mellitus**.)\n  - **Glukagon** (aus **Alphazellen**, beim Fasten/Sport): Signalisiert der Leber, Glykogen abzubauen und neue Glukose freizusetzen → **Blutzucker steigt**!',
              analogy: 'Insulin ist der „Schlüssel“, der die Türen der Körperzellen für Zucker aus dem Blut aufschließt; Glukagon ist der „Lagerverwalter“, der bei leerem Blut wieder Zucker aus dem Leber-Tresor holt!',
              takeaway: 'Pankreas = Verdauungsenzyme + Bicarbonat (exokrin) UND Blutzucker-Waage aus Insulin (senkt) & Glukagon (hebt) (endokrin).',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Welches Hormon schüttet die Bauchspeicheldrüse nach einer kohlenhydratreichen Mahlzeit aus, damit Muskel- und Leberzellen Glukose aufnehmen und der Blutzucker wieder sinkt?',
                options: [
                  'Glukagon aus den Alphazellen',
                  'Insulin aus den Betazellen',
                  'Pepsin aus dem Magen',
                ],
                correct: 1,
                why: 'Genau! Insulin ist das einzige Hormon unseres Körpers, das den Blutzuckerspiegel direkt effektiv senken kann.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier großen Aufgabenfelder der Leber als Stoffwechselzentrale.',
              diagram: liverConceptDiagram,
            },
            {
              caption: 'Anatomische Lage der Leber im rechten Oberbauch direkt über Magen und Darm.',
              diagram: {
                type: 'preset',
                title: 'Die Leber im Oberbauch',
                preset: 'anatomie',
                highlight: 'leber',
              },
            },
            {
              caption: 'Die Blutzucker-Waage: Wechsle zwischen „Nach dem Essen“ (Insulin) und „Fasten / Sport“ (Glukagon)!',
              diagram: {
                type: 'balance',
                title: 'Blutzucker-Regulation: Insulin vs. Glukagon',
                fulcrum: 'Blutzucker (~70–100 mg/dL)',
                left: { label: 'Insulin (Betazellen)', items: ['Zellen nehmen Glukose auf', 'Leber speichert Glykogen', 'Blutzucker sinkt ↓'] },
                right: { label: 'Glukagon (Alphazellen)', items: ['Leber baut Glykogen ab', 'Glukose strömt ins Blut', 'Blutzucker steigt ↑'] },
                states: [
                  { name: 'Nach dem Essen', tilt: -12, note: 'Blutzucker steigt → Betazellen schütten Insulin aus → Glukose wandert in Zellen & Glykogenspeicher.' },
                  { name: 'Fasten / Ausdauersport', tilt: 12, note: 'Blutzucker sinkt → Alphazellen schütten Glukagon aus → Leber gibt gespeicherte Glukose ins Blut ab.' },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum kann ein gesunder Mensch problemlos **12 Stunden über Nacht schlafen**, ohne dass sein Gehirn (das fast ausschließlich Glukose verbrennt!) unterzuckert — und wie ändert sich die Hormonlage direkt nach dem Frühstück?',
            steps: [
              'Nachtphase (Fasten) prüfen: Da stundenlang keine Nahrung nachkommt, sinkt der Blutzucker leicht ab.',
              'Gegenregulation durch Glukagon: Die **Alphazellen** der Bauchspeicheldrüse schütten **Glukagon** aus → die **Leber** spaltet ihren **Glykogenspeicher** wieder in Glukose auf und gibt sie gleichmäßig ins Blut ab (später unterstützt durch Neubildung = Gluconeogenese).',
              'Nach dem Frühstück: Über die Darmzotten und Pfortader strömt frische Glukose ein → der Blutzucker steigt.',
              'Umschalten auf Insulin: Die **Betazellen** schütten **Insulin** aus (Glukagon wird gedrosselt) → Muskel- und Fettzellen nehmen Glukose auf, und die Leber füllt ihren Glykogenspeicher wieder auf!',
            ],
            answer: 'Nachts hält **Glukagon** den Blutzucker über den Leber-Glykogenspeicher stabil; nach dem Frühstück senkt **Insulin** den Blutzucker und füllt die Speicher wieder auf.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Aufgabe präzise der **Leber**, der **Gallenblase** oder der **Bauchspeicheldrüse (Pankreas)** zu.',
              groups: ['Leber (Hepar)', 'Gallenblase', 'Bauchspeicheldrüse (Pankreas)'],
              items: [
                { text: 'Entgiftet Alkohol/Medikamente und wandelt Ammoniak in Harnstoff um', group: 0 },
                { text: 'Speichert und dickt die vorgefertigte Gallenflüssigkeit bis zur Mahlzeit ein', group: 1 },
                { text: 'Schüttet Insulin (Betazellen) und Glukagon (Alphazellen) ins Blut aus', group: 2 },
                { text: 'Produziert täglich ~0,6 L Galle, Gerinnungsfaktoren und speichert Glykogen', group: 0 },
                { text: 'Gibt Lipase, Trypsin, Amylase und Bicarbonat in den Zwölffingerdarm ab', group: 2 },
                { text: 'Zieht sich nach fettreichem Essen zusammen und entleert ihren Vorrat in den Darm', group: 1 },
              ],
              hints: ['Bildung der Galle + Entgiftung = Leber; reiner Speicherbeutel = Gallenblase; Enzyme + Bicarbonat + Insulin/Glukagon = Pankreas.'],
              explain: 'Die klare Aufgabenteilung zwischen Leber, Gallenblase und Pankreas ist zentral für Verdauung und Stoffwechsel.',
            },
            makeLabelTask(
              'Beschrifte die zentralen Aufgaben der Leber in der Übersichtsgrafik.',
              liverConceptDiagram,
              [0, 1, 2, 3, 4],
              ['In der Mitte steht das Organ an der Pfortader, außen seine vier großen Stoffwechsel-Aufgaben.'],
              'Entgiftung, Glykogenspeicher, Gallenproduktion und Eiweiß-Synthese machen die Leber unersetzlich.',
            ),
            {
              type: 'connect',
              afterBite: 2,
              prompt: 'Verbinde jeden Boten- oder Wirkstoff aus dem Oberbauch genau mit seiner physiologischen Wirkung.',
              nodes: [
                { id: 'insulin', label: 'Insulin', role: 'Hormon' },
                { id: 'glukagon', label: 'Glukagon', role: 'Hormon' },
                { id: 'galle', label: 'Gallensäuren', role: 'Sekret' },
                { id: 'bicarb', label: 'Bicarbonat (Pankreas)', role: 'Sekret' },
                { id: 'senkt', label: 'Öffnet Zellen für Glukose (BZ ↓)', role: 'Wirkung' },
                { id: 'hebt', label: 'Löst Leber-Glykogen (BZ ↑)', role: 'Wirkung' },
                { id: 'emulg', label: 'Emulgiert große Fetttropfen', role: 'Wirkung' },
                { id: 'neutr', label: 'Neutralisiert sauren Magenbrei', role: 'Wirkung' },
              ],
              edgeKinds: [{ id: 'wirkt', label: 'bewirkt', tone: 'amber' }],
              expected: [
                { from: 'insulin', to: 'senkt', kind: 'wirkt' },
                { from: 'glukagon', to: 'hebt', kind: 'wirkt' },
                { from: 'galle', to: 'emulg', kind: 'wirkt' },
                { from: 'bicarb', to: 'neutr', kind: 'wirkt' },
              ],
              hints: ['Insulin senkt BZ, Glukagon hebt BZ, Gallensäuren emulgieren Fett, Bicarbonat neutralisiert Säure.'],
              explain: 'Erst durch Bicarbonat und Gallensäuren können die Pankreas-Enzyme im Dünndarm optimal arbeiten.',
            },
            {
              type: 'multi',
              afterBite: 1,
              prompt: 'Welche Aussagen über Leber, Galle und Bauchspeicheldrüse stimmen?',
              options: [
                'Die Pfortader leitet nährstoffreiches Blut aus dem Verdauungstrakt zuerst in die Leber.',
                'Gallensäuren wirken wie Spülmittel (Emulgierung) und vergrößern die Angriffsfläche für Lipase.',
                'Die Bauchspeicheldrüse ist zugleich eine exokrine Verdauungsdrüse und eine endokrine Hormondrüse.',
                'Die Gallenblase produziert das Hormon Insulin zur Fettspaltung.',
              ],
              correct: [0, 1, 2],
              hints: ['Drei Aussagen sind medizinisch exakt; prüfe, wo Insulin tatsächlich entsteht!'],
              explain: 'Insulin stammt ausschließlich aus den Betazellen der Langerhans-Inseln in der Bauchspeicheldrüse.',
            },
            {
              type: 'scenario',
              prompt: 'Finale (Alltags-Wissen): Deine Laufpartnerin Clara (bekannter Typ-1-Diabetes, Insulinpumpe) wirkt beim Joggen plötzlich zittrig, kaltschweißig, blass und leicht verwirrt. Sie sagt: „Mir ist ganz komisch flau.“ Wie reagierst du sicher? (Lern-Szenario, ersetzt keine ärztliche Schulung.)',
              start: 'b1',
              meters: [
                { id: 'blutzucker_stabil', label: 'Stabilität', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'fachklarheit', label: 'Fachklarheit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'b1',
                  text: 'Zittern, Kaltschweißigkeit, Blässe und Konzentrationsstörung beim Sport deuten typischerweise auf eine akute **Unterzuckerung (Hypoglykämie)** hin — Clara ist noch bei vollem Bewusstsein und kann sicher schlucken. Was ist jetzt der richtige erste Schritt?',
                  choices: [
                    {
                      text: 'Sofort anhalten, hinsetzen lassen, schnell wirksame Kohlenhydrate geben (z. B. Traubenzucker / süßen Saft) und Blutzucker messen — kein Insulin spritzen!',
                      next: 'b2_good',
                      score: 2,
                      feedback: 'Goldrichtig! Schnell resorbierbare Glukose hebt den Blutzucker binnen Minuten wieder an; Insulin würde ihn lebensgefährlich weiter senken.',
                      effects: { blutzucker_stabil: 35, fachklarheit: 25 },
                    },
                    {
                      text: '„Dein Blutzucker ist bestimmt zu hoch — gib dir schnell extra Insulin und lauf noch bis zum Auto weiter!“',
                      next: 'b2_bad',
                      score: 0,
                      feedback: 'Lebensgefährliche Verwechslung! Zittern und Kaltschweiß beim Sport sprechen für Unterzuckerung — zusätzliches Insulin könnte zur Bewusstlosigkeit führen!',
                      effects: { blutzucker_stabil: -30, fachklarheit: -25 },
                    },
                  ],
                },
                {
                  id: 'b2_good',
                  text: 'Nach 10 Minuten Pause mit Traubenzucker steigt Claras Blutzucker wieder in den Zielbereich und das Zittern lässt nach. Warum empfiehlt es sich jetzt noch, kurz abzuwarten und ggf. ein kleines Stück Brot/Banane zu essen?',
                  choices: [
                    {
                      text: 'Damit der Blutzucker nach dem schnellen Traubenzucker durch langsamere Kohlenhydrate stabil bleibt — und falls jemand bei Unterzuckerung bewusstlos wird, niemals etwas einflößen, sondern sofort Notruf 112 (144 CH)!',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Du verbindest Blutzucker-Physiologie mit lebensrettendem Notfallwissen (Erstickungsgefahr bei Bewusstlosigkeit!).',
                      effects: { blutzucker_stabil: 25, fachklarheit: 25 },
                    },
                    {
                      text: 'Gar nicht nötig — sobald das Zittern aufhört, kann sie sofort einen harten Schlusssprint ohne Messung machen.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Zu früh: Muskelarbeit verbraucht sofort wieder viel Glukose, weshalb der Blutzucker rasch erneut abfallen kann.',
                      effects: { blutzucker_stabil: -10, fachklarheit: -10 },
                    },
                  ],
                },
                {
                  id: 'b2_bad',
                  text: 'Clara stoppt dich zum Glück selbst: „Nein, kein Insulin! Ich bin unterzuckert, ich brauche Traubenzucker!“ Wie hilfst du jetzt richtig?',
                  choices: [
                    {
                      text: 'Sofort hinsetzen, ihren Traubenzucker oder Saft anreichen, Messung abwarten, bei Verschlechterung oder Bewusstlosigkeit sofort 112 (144 CH) rufen und nichts in den Mund geben!',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Wichtige Kurskorrektur! Jetzt weißt du sicher: Insulin senkt den Blutzucker, Traubenzucker hebt ihn.',
                      effects: { blutzucker_stabil: 35, fachklarheit: 20 },
                    },
                    {
                      text: 'Erst einmal nur klares Leitungswasser trinken lassen und weiterjoggen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Wasser enthält keine Glukose — beim Weiterlaufen fällt der Blutzucker gefährlich weiter ab!',
                      effects: { blutzucker_stabil: -20, fachklarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Stark gemeistert! Du beherrschst die Insulin-/Blutzucker-Physiologie und erkennst Unterzuckerung samt sicherer Erster Hilfe zuverlässig.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Erkenntnis: Bei Unterzuckerung sofort Pause + schneller Zucker (solange bei Bewusstsein), niemals Insulin; bei Bewusstlosigkeit sofort Notruf!',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Unterzuckerung braucht schnelle Glukose und Ruhe — starte das Szenario gern noch einmal!',
                  choices: [],
                },
              ],
              hints: ['Insulin senkt den Blutzucker, Traubenzucker hebt ihn! Bei Bewusstlosigkeit niemals etwas einflößen, sondern sofort Notruf rufen.'],
              explain: 'Wer die Wirkung von Insulin klar im Kopf hat, verwechselt im Ernstfall niemals Unterzuckerung mit Überzuckerung.',
            },
          ],
        }),
      },

      /* ---------- Lektion 11 ---------- */
      {
        id: 'smed-l11',
        title: 'Energiestoffwechsel & Zellatmung: Glykolyse, Citratzyklus, Atmungskette & Laktat',
        goal: 'Die vier Stufen der aeroben Zellatmung samt ihren Zellorten und der ATP-Bilanz sicher überblicken sowie aerobe und anaerobe Energiebereitstellung (Laktat) physiologisch präzise vergleichen.',
        set: makeSet('smed-l11-set', now, {
          kind: 'general',
          topic: 'Energiestoffwechsel, Zellatmung (ATP) & Laktat',
          intro: 'Glukose und Sauerstoff sind endlich in deiner Muskelzelle angekommen — aber wie wird aus einem Zuckermolekül tatsächlich nutzbare Energie (**ATP**)? Hier verfolgst du den wohl wichtigsten biochemischen Motor des Lebens: die Zellatmung.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Die ATP-Bilanz: Warum Sauerstoff deine Energieausbeute versechzehnfacht',
            role: 'Biochemie-Analyst:in',
            setting: 'Ein 400-m-Sprinter und eine Marathonläuferin verbrennen beide Glukose — doch ihre Zellen nutzen völlig unterschiedliche Gänge. Warum?',
            goal: 'Ordne Glykolyse, Citratzyklus und Atmungskette ihren Zellorten zu und entlarve alte Mythen rund um Laktat.',
          },
          glossary: [
            { term: 'ATP (Adenosintriphosphat)', def: 'Universelle Energiewährung jeder Zelle; beim Abspalten einer Phosphatgruppe (ATP → ADP + Pi) wird sofort nutzbare Energie frei.' },
            { term: 'Glykolyse', def: 'Erster Schritt des Zuckerabbaus im Zellplasma (ohne O₂): 1 Glukose wird in 2 Pyruvat gespalten; Netto-Gewinn: 2 ATP.' },
            { term: 'Citratzyklus (Krebs-Zyklus)', def: 'Kreisprozess in der Mitochondrien-Matrix, der den Restzucker vollständig zu CO₂ abbaut und energiereiche Elektronenträger (NADH, FADH₂) auflädt.' },
            { term: 'Atmungskette (Oxidative Phosphorylierung)', def: 'Elektronen-Transportkette an der inneren Mitochondrienmembran; nutzt Sauerstoff als Endakzeptor und erzeugt ~26–28 ATP (plus Wasser).' },
            { term: 'Anaerobe Glykolyse & Laktat', def: 'Schneller Not-/Turbogang bei hohem Energiebedarf ohne ausreichend O₂: liefert blitzschnell 2 ATP pro Glukose und wandelt Pyruvat in Laktat (Milchsäuresalz) um.' },
          ],
          bites: [
            {
              title: 'ATP & Schritt 1 (Glykolyse): Blitzstart im Zellplasma ohne Sauerstoff',
              text: 'Deine Zellen können Glukose nicht direkt als „Treibstoff“ für Muskeln oder Ionenpumpen verfeuern — sie wechseln sie zuerst in kleine, sofort nutzbare Energie-Münzen um: **ATP (Adenosintriphosphat)**. Pro Tag setzt dein Körper rund **50 bis 70 kg ATP** um (durch ständiges Wiederaufladen von **ADP → ATP**!). Der Abbau eines Glukosemoleküls startet immer mit der **Glykolyse** im **Zellplasma (Zytoplasma)**: Ein $C_6$-Zucker (Glukose) wird in **2 $C_3$-Moleküle (Pyruvat)** gespalten. Das Besondere: Die Glykolyse braucht **keinen Sauerstoff**, läuft extrem schnell ab und liefert einen bescheidenen Netto-Gewinn von **2 ATP** plus 2 beladene Elektronenträger (**NADH**).',
              analogy: 'Glukose ist wie ein 100-Euro-Schein, ATP sind 1-Euro-Münzen für den Automaten — die Glykolyse wechselt blitzschnell die ersten zwei Münzen direkt im Vorraum (Zytoplasma).',
              takeaway: 'Die Glykolyse findet im Zytoplasma ohne $O_2$ statt und liefert aus 1 Glukose: 2 Pyruvat + 2 ATP (netto).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wo in der Zelle läuft die **Glykolyse** ab — und benötigt sie Sauerstoff ($O_2$)?',
                options: [
                  'Im Zellkern und nur mit sehr viel Sauerstoff',
                  'Im Zellplasma (Zytoplasma) und völlig ohne Sauerstoff',
                  'Ausschließlich in den Lungenbläschen',
                ],
                correct: 1,
                why: 'Genau! Deshalb funktioniert die Glykolyse sogar in reifen roten Blutkörperchen (die gar keine Mitochondrien haben) und bei schnellen Sprints!',
              },
            },
            {
              title: 'In den Mitochondrien: Citratzyklus & Atmungskette (der große ATP-Jackpot!)',
              text: 'Ist genug **Sauerstoff ($O_2$)** vorhanden, wandert das Pyruvat in die **Mitochondrien** — jetzt startet der hoch effiziente **aerobe** Hauptteil:\n- **Schritt 2 (Pyruvat-Oxidation):** Pyruvat wird unter Abspaltung von $CO_2$ zu **Acetyl-CoA** umgebaut.\n- **Schritt 3 (Citratzyklus / Krebs-Zyklus in der Matrix):** Zerlegt Acetyl-CoA vollständig in unser Ausatemgas **$CO_2$**, liefert 2 weitere ATP und lädt vor allem jede Menge Energie-Taxis (**NADH** und **$FADH_2$**) mit Elektronen und Wasserstoff auf.\n- **Schritt 4 (Atmungskette an der inneren Mitochondrienmembran):** Hier steckt der gigantische Jackpot! Die Elektronen von NADH/$FADH_2$ treiben Protonenpumpen an; der entstehende Protonengradient dreht die molekulare Turbine **ATP-Synthase** — rund **26–28 ATP** entstehen! Am Ende fängt **Sauerstoff ($O_2$)** die Elektronen ab und bildet harmloses **Wasser ($H_2O$)**.\n**Gesamtbilanz aerob:** Aus 1 Glukose + 6 $O_2$ entstehen $6\\,CO_2 + 6\\,H_2O +$ **ca. 30–32 ATP**!',
              analogy: 'Wenn die Glykolyse 2 Münzen liefert, ist die Atmungskette das Großkraftwerk mit Wasserturbine (ATP-Synthase), das den ganzen Rest auf ~32 ATP hochschraubt!',
              takeaway: 'Erst im Mitochondrium (Citratzyklus + Atmungskette mit $O_2$) entsteht der Löwenanteil von ~26–28 ATP — insgesamt ca. 30–32 ATP pro Glukose.',
              figure: 1,
              check: {
                type: 'gap',
                prompt: 'Der weitaus größte Teil des zellulären ATP (~26–28 Moleküle pro Glukose) entsteht mithilfe von Sauerstoff in der {{1}} an der inneren Mitochondrienmembran.',
                answer: ['Atmungskette', 'oxidativen Phosphorylierung'],
                options: ['Glykolyse', 'Atmungskette', 'Gallenblase', 'Mitose'],
                why: 'Die Atmungskette (oxidative Phosphorylierung) nutzt den Sauerstoff als Elektronen-Endakzeptor und betreibt die ATP-Synthase.',
              },
            },
            {
              title: 'Aerob vs. Anaerob: Warum Laktat kein „Abfallgift“ ist!',
              text: 'Beim maximalen 400-m-Sprint brauchen deine Beinmuskeln schneller ATP, als Herz und Lunge Sauerstoff nachliefern können. Also schaltet die Zelle in den **anaeroben** Turbogang: Sie lässt die Glykolyse auf Hochtouren laufen (**nur 2 ATP/Glukose**, aber extrem schnell!) und wandelt das anfallende Pyruvat in **Laktat** um (so wird $NAD^+$ regeneriert, damit die Glykolyse nicht sofort stehenbleibt!). **Moderne Sportmedizin räumt mit einem alten Mythos auf:** Laktat ist **kein schädliches Abfallgift**! Herzmuskel und ruhende Skelettmuskeln nutzen Laktat sogar direkt als **hochwertigen Brennstoff**, und die **Leber** baut es im **Cori-Zyklus** wieder zu frischer Glukose zurück!',
              contrast: {
                myth: '„Laktat ist ein giftiges Stoffwechsel-Abfallprodukt, das den Muskel schädigt und am übernächsten Tag Muskelkater auslöst.“',
                reality: 'Laktat ist ein **nützlicher Zwischen-Energieträger**, den Herz, Leber und Muskeln zügig recyceln — die kurzfristige Ermüdung beim Sprint hängt mit der begleitenden $H^+$-Ansammlung zusammen, nicht mit einem „Laktat-Gift“.',
                why: 'Im Cori-Zyklus recycelt die Leber Laktat effizient zurück zu Glukose; Muskelkater dagegen entsteht durch mechanische Mikrorisse.',
              },
              takeaway: 'Aerob = ~32 ATP (ausdauernd, braucht $O_2$); Anaerob = 2 ATP + Laktat (blitzschnell für Sprints, Laktat wird recycelt!).',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Die vollständige aerobe Zellatmung liefert pro Glukosemolekül ungefähr 15- bis 16-mal so viel ATP (~30–32 ATP) wie die rein anaerobe Glykolyse (2 ATP).',
                answer: true,
                why: 'Genau! ~30–32 ATP gegenüber 2 ATP — genau deshalb brauchen wir für Ausdauerleistungen zwingend eine gut funktionierende Sauerstoffversorgung!',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier aufeinanderfolgenden Stationen der aeroben Zellatmung vom Zytoplasma bis zur inneren Mitochondrienmembran.',
              diagram: cellRespFlowDiagram,
            },
            {
              caption: 'Der gewaltige Unterschied in der ATP-Ausbeute pro Glukosemolekül: Anaerob vs. Aerob.',
              diagram: {
                type: 'bars',
                title: 'ATP-Ausbeute pro Glukosemolekül (ca.)',
                unit: 'ATP',
                bars: [
                  { label: 'Anaerob (nur Glykolyse)', value: 2 },
                  { label: 'Aerob: Glykolyse + Citratzyklus', value: 4 },
                  { label: 'Aerob: Gesamt inkl. Atmungskette', value: 32 },
                ],
              },
            },
            {
              caption: 'Aerobe Zellatmung und anaerobe Laktatbildung im direkten Leistungsvergleich.',
              diagram: {
                type: 'compare',
                title: 'Aerob vs. Anaerob im Stoffwechsel',
                columns: [
                  {
                    title: 'Aerobe Zellatmung',
                    items: ['Benötigt Sauerstoff (O₂)', 'Ort: Zytoplasma + Mitochondrien', 'Ausbeute: ~30–32 ATP / Glukose', 'Ideal für Alltag & Ausdauer'],
                  },
                  {
                    title: 'Anaerobe Glykolyse',
                    items: ['Ohne Sauerstoff (O₂)', 'Ort: nur Zytoplasma', 'Ausbeute: 2 ATP / Glukose (+ Laktat)', 'Ideal für kurze Maximalsprints'],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein 100-m-Sprinter und ein 10-km-Läufer verbrauchen beide enorme Energie. Erkläre anhand der ATP-Bilanz und Geschwindigkeit, warum der Sprinter auf anaerobe Prozesse setzt, während ein Marathonläufer ohne aerobe Zellatmung nach wenigen Minuten abbrechen müsste!',
            steps: [
              'Energie-Geschwindigkeit im Sprint prüfen: In 10 Sekunden maximaler Leistung ist der ATP-Bedarf pro Sekunde extrem hoch — die **Glykolyse** (+ Kreatinphosphat-Speicher) liefert ATP viel schneller als die lange Mitochondrien-Kette.',
              'Kosten des anaeroben Gangs bilanzieren: Nur **2 ATP pro Glukose**! Für dieselbe ATP-Menge verbraucht die anaerobe Glykolyse rund **15- bis 16-mal so viel Glukose** wie die aerobe Atmung — die Glykogenspeicher wären rasant leer.',
              'Ausdauer-Strategie beim 10-km-/Marathonlauf: Bei gemäßigtem Tempo können Lunge und Herz ausreichend **$O_2$** an die Mitochondrien liefern → **Citratzyklus + Atmungskette** erzeugen sparsame **~30–32 ATP pro Glukose** (plus sehr ergiebige Fettverbrennung!).',
              'Fazit: Anaerob = hoher Durchsatz für Sekunden; Aerob = maximale Effizienz für Stunden.',
            ],
            answer: 'Sprint = anaerob (extrem schnell, aber ineffizient: 2 ATP/Glukose); Ausdauer = aerob (~30–32 ATP/Glukose dank Mitochondrien & $O_2$).',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die **4 Stufen der aeroben Zellatmung** vom Zuckerabbau bis zur großen ATP-Synthese in die richtige Reihenfolge.',
              items: [
                'Glykolyse im Zytoplasma (Glukose → 2 Pyruvat + 2 ATP)',
                'Pyruvat-Oxidation beim Eintritt ins Mitochondrium (→ Acetyl-CoA + CO₂)',
                'Citratzyklus in der Mitochondrien-Matrix (liefert CO₂, NADH & FADH₂)',
                'Atmungskette an der inneren Mitochondrienmembran (O₂ + ~26–28 ATP)',
              ],
              hints: ['Vom Zytoplasma hinein ins Mitochondrium: Glykolyse → Pyruvat-Oxidation → Citratzyklus → Atmungskette.'],
              explain: 'Jede Stufe bereitet die nächste vor, bis die Atmungskette den Großteil des ATP mithilfe von Sauerstoff gewinnt.',
            },
            makeLabelTask(
              'Beschrifte die vier Stationen der aeroben Zellatmung im Ablaufdiagramm.',
              cellRespFlowDiagram,
              [0, 1, 2, 3],
              ['Von der Glykolyse im Zellplasma bis zur Atmungskette an der inneren Mitochondrienmembran.'],
              'Glykolyse, Pyruvat-Oxidation, Citratzyklus und Atmungskette arbeiten als vierstufige Energiekaskade.',
            ),
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Sortiere jedes Merkmal korrekt in **Aerobe Zellatmung** oder **Anaerobe Glykolyse (Laktatweg)**.',
              groups: ['Aerobe Zellatmung', 'Anaerobe Glykolyse'],
              items: [
                { text: 'Benötigt Sauerstoff (O₂) als Endakzeptor in der Atmungskette', group: 0 },
                { text: 'Liefert blitzschnell nur 2 ATP pro Glukosemolekül', group: 1 },
                { text: 'Findet maßgeblich in den Mitochondrien statt (~30–32 ATP gesamt)', group: 0 },
                { text: 'Wandelt Pyruvat zu Laktat um und läuft rein im Zytoplasma ab', group: 1 },
                { text: 'Endprodukte sind ausschließlich CO₂ und Wasser (H₂O)', group: 0 },
                { text: 'Dominiert bei einem maximalen 400-m-Sprint unter Sauerstoffschuld', group: 1 },
              ],
              hints: ['Mit $O_2$, Mitochondrien & ~32 ATP = aerob; ohne $O_2$, Zytoplasma, 2 ATP & Laktat = anaerob.'],
              explain: 'Unser Körper schaltet je nach Belastungsintensität fließend zwischen beiden Stoffwechselwegen um.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Wie viele **ATP-Moleküle** gewinnt eine menschliche Zelle ungefähr insgesamt aus **einem einzigen Glukosemolekül** bei vollständiger **aerober Zellatmung**?',
              min: 0,
              max: 60,
              step: 2,
              unit: 'ATP',
              answer: 32,
              tolerance: 4,
              hints: ['Es sind rund 15- bis 16-mal so viele wie die 2 ATP der reinen Glykolyse!'],
              explain: 'Je nach Transportweg ins Mitochondrium liefert die vollständige aerobe Zellatmung rund 30 bis 32 ATP pro Glukosemolekül.',
            },
            {
              type: 'spotError',
              prompt: 'Finale: Entdecke die fachlich falsche Behauptung in dieser Zusammenfassung zum Energiestoffwechsel!',
              steps: [
                'ATP (Adenosintriphosphat) ist die universelle, sofort nutzbare Energiewährung der menschlichen Zellen.',
                'Die Glykolyse spaltet im Zytoplasma Glukose ohne Sauerstoff in zwei Pyruvat-Moleküle und liefert netto 2 ATP.',
                'In der Atmungskette entsteht der Großteil des ATP im Zellkern, während Sauerstoff dort überhaupt nicht gebraucht wird.',
                'Laktat ist kein toxischer Abfall, sondern kann von Herzmuskel, Muskeln und der Leber (Cori-Zyklus) wieder energetisch genutzt werden.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Atmungskette läuft an der inneren Membran der Mitochondrien ab und braucht zwingend Sauerstoff (O₂) als finalen Elektronenakzeptor!',
                'Die Glykolyse produziert pro Glukose 32 ATP.',
                'ATP wird ausschließlich in der Leber gebraucht.',
              ],
              correctFix: 0,
              hints: ['Prüfe Zellort und Sauerstoffbedarf der Atmungskette!'],
              explain: 'Ohne Sauerstoff in der mitochondrialen Atmungskette staut sich die Elektronenkette sofort — deshalb ist $O_2$-Mangel so lebensbedrohlich.',
            },
          ],
        }),
      },

      /* ---------- Lektion 12 ---------- */
      {
        id: 'smed-l12',
        title: 'Nieren, Nephron & Wasserhaushalt: GFR, Rückresorption, Elektrolyte, ADH & RAAS',
        goal: 'Die Filtration und 99-%-Rückresorption im Nephron erklären, die Bedeutung von GFR sowie Natrium und Kalium verstehen und das Zusammenspiel von ADH und RAAS bei Wasserverlust und Blutdruckabfall anwenden.',
        set: makeSet('smed-l12-set', now, {
          kind: 'general',
          topic: 'Nieren, Nephron, GFR, Elektrolyte, ADH & RAAS-System',
          intro: 'Deine beiden bohnenförmigen Nieren wiegen zusammen nur ~300 Gramm, erhalten aber rund ein Fünftel deines gesamten Herzzeitvolumens! Jeden Tag filtern sie gigantische 180 Liter Flüssigkeit ab — und gewinnen fast alles punktgenau wieder zurück.',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Das 180-Liter-Wunder: Wie zwei Millionen Nephrone deinen Körper im Lot halten',
            role: 'Nephrologie-Entdecker:in',
            setting: 'Warum musst du nicht 180 Liter am Tag trinken — und wie schaffen es deine Nieren an einem heißen Wandertag, den Urin dunkel zu konzentrieren und den Blutdruck stabil zu halten?',
            goal: 'Ordne das Nephron, balanciere GFR und Rückresorption im Regler und verknüpfe ADH und RAAS sicher im Hitzefall.',
          },
          hook: {
            title: 'Erst schätzen: Wie viel Primärharn filtern deine Nieren an einem einzigen Tag ab?',
            text: 'Rund 1.500 bis 1.800 Liter Blut strömen jeden Tag durch deine beiden Nieren. Wie viel Vor-Urin (**Primärharn**) drücken die winzigen Filterkörperchen dabei täglich ab — bevor die Rückgewinnung einsetzt?',
            analogy: 'Wie ein gründlicher Frühjahrsputz: Du räumst erst den ganzen Kleiderschrank leer (180 Liter!), wirfst nur den echten Müll weg (1,5 Liter) und legst alles Gute (99 %) sauber zurück!',
            check: {
              type: 'choice',
              q: 'Wie viel Liter Primärharn bilden gesunde menschliche Nieren pro Tag, bevor rund 99 % wieder rückresorbiert werden?',
              options: [
                'Nur rund 1,5 Liter',
                'Etwa 15 Liter',
                'Etwa 180 Liter (eine ganze volle Badewanne!)',
              ],
              correct: 2,
              why: 'Unglaublich, aber wahr: Bei einer normalen glomerulären Filtrationsrate (GFR) von ~125 ml/min entstehen täglich rund 180 Liter Primärharn!',
            },
          },
          glossary: [
            { term: 'Nephron', def: 'Kleinste funktionelle Filtereinheit der Niere (ca. 1 Million pro Niere) aus Nierenkörperchen (Glomerulus) und Nierenkanälchen (Tubulussystem).' },
            { term: 'GFR (Glomeruläre Filtrationsrate)', def: 'Volumen an Primärharn, das alle Nierenkörperchen zusammen pro Minute abfiltern (gesunder Richtwert: ~90–120 ml/min).' },
            { term: 'Rückresorption', def: 'Gezielte Rückgewinnung von ~99 % des Wassers sowie von Glukose, Aminosäuren und Elektrolyten aus dem Primärharn zurück ins Blut.' },
            { term: 'Elektrolyte (Na⁺, K⁺)', def: 'Geladene Mineralsalze im Blut: Natrium (Na⁺) bindet Wasser und prägt den Blutdruck; Kalium (K⁺) ist lebenswichtig für Nerven- und Herzmuskelerregung.' },
            { term: 'ADH (Antidiuretisches Hormon / Vasopressin)', def: 'Hormon aus Hypothalamus/Hypophyse: baut bei Wassermangel Wasserkanäle (Aquaporine) ins Sammelrohr ein → mehr Wasser bleibt im Körper.' },
            { term: 'RAAS (Renin-Angiotensin-Aldosteron-System)', def: 'Hormonelle Kaskade, die bei Blutdruck- oder Volumenabfall Gefäße verengt (Angiotensin II) und Salz + Wasser zurückhält (Aldosteron).' },
          ],
          bites: [
            {
              title: 'Das Nephron & die GFR: Zwei Millionen Präzisionsfilter',
              text: 'Die beiden **Nieren** liegen geschützt rechts und links der Wirbelsäule im hinteren Bauchraum (unterhalb der letzten Rippen). Jede Niere enthält rund **1 Million Nephrone**, und jedes Nephron arbeitet in zwei Schritten:\n1. **Glomeruläre Filtration:** Im feinen Gefäßknäuel (**Glomerulus**) presst der Blutdruck Wasser, Salze, Glukose, Aminosäuren und Abfallstoffe (z. B. **Harnstoff**, **Kreatinin**) durch einen dreischichtigen Feinfilter in die Bowman-Kapsel → **Primärharn**! **Wichtig:** Große **Bluteiweiße (Albumin)** und **Blutzellen** passen im gesunden Filter *nicht* hindurch — tauchen sie im Urin auf, ist das ein wichtiges Warnsignal für die Medizin! Die Filterleistung heißt **GFR** (gesund ca. **90–120 ml/min** ≈ **150–180 Liter/Tag**).',
              analogy: 'Der Glomerulus ist wie ein feines Nudelsieb unter Wasserdruck: Wasser und kleine Teilchen laufen durch, große Proteine und Blutzellen bleiben sicher im Blut.',
              takeaway: 'Rund 2 Millionen Nephrone filtern mit einer GFR von ~90–120 ml/min täglich bis zu 180 L Primärharn — Blutzellen und große Proteine bleiben zurück.',
              figure: 0,
              check: {
                type: 'estimate',
                q: 'Ungefähr wie viele **Liter Primärharn** filtern zwei gesunde Nieren pro Tag (bei einer GFR von ca. 125 ml/min)?',
                min: 20,
                max: 300,
                step: 10,
                unit: 'L/Tag',
                answer: 180,
                tolerance: 25,
                why: '$125\\,\\text{ml/min} \\times 1.440\\,\\text{min/Tag} = 180.000\\,\\text{ml} = 180\\,\\text{Liter/Tag}$!',
              },
            },
            {
              title: 'Rückresorption & Elektrolyte: 99 % Recycling im Tubulussystem',
              text: 'Aus dem Glomerulus fließt der Primärharn durch das gewundene **Tubulussystem** (**proximaler Tubulus → Henle-Schleife → distaler Tubulus → Sammelrohr**). Hier passiert das eigentliche Wunder: Rund **99 % des Wassers** sowie **100 % der Glukose** (solange der Blutzucker normal ist!) und Aminosäuren werden aktiv und passiv zurück ins Blut geholt — übrig bleiben nur **~1,5 Liter Endharn** voller konzentrierter Abfallstoffe (Harnstoff, Harnsäure, Kreatinin, Medikamentenreste)! Gleichzeitig regeln die Nieren lebenswichtige **Elektrolyte**:\n- **Natrium ($Na^+$):** Haupt-Ion außerhalb der Zellen — wo Natrium hingeht, folgt osmotisch **Wasser** (entscheidend für Blutvolumen & Blutdruck!).\n- **Kalium ($K^+$):** Haupt-Ion innerhalb der Zellen — muss im Blut extrem eng (ca. 3,5–5,0 mmol/L) gehalten werden, weil zu hohe oder zu niedrige Werte gefährliche **Herzrhythmusstörungen** auslösen können!',
              pitfall: 'Bei stark erhöhtem Blutzucker (z. B. unbehandelter Diabetes mellitus) sind die Glukose-Transporter im proximalen Tubulus überlastet → Glukose bleibt im Urin und zieht osmotisch viel Wasser mit (starker Harndrang & Durst!).',
              takeaway: 'Im Tubulussystem werden ~99 % des Wassers, alle Nährstoffe und präzise dosierte Mengen $Na^+$ und $K^+$ zurückgewonnen → ~1,5 L Endharn/Tag.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Im gesunden Nephron wird fast die gesamte gefilterte Glukose im Tubulussystem vollständig ins Blut zurückgeholt, sodass normaler Endharn zuckerfrei ist.',
                answer: true,
                why: 'Genau! Der Körper verschwendet keinen wertvollen Zucker — Glukose im Urin tritt erst auf, wenn die Nierenschwelle (sehr hoher Blutzucker) überschritten wird.',
              },
            },
            {
              title: 'ADH & das RAAS-System: Die hormonelle Fernsteuerung von Wasser & Blutdruck',
              text: 'Wie passen die Nieren Urinmenge und Blutdruck sekündlich an Trinkmenge, Schwitzen oder Blutverlust an? Über zwei meisterhafte Hormon-Regelkreise:\n1. **ADH (Antidiuretisches Hormon / Vasopressin):** Registriert das Gehirn (Hypothalamus), dass das Blut „zu salzig/konzentriert“ ist (z. B. beim Schwitzen ohne Trinken), schüttet die Hirnanhangdrüse **ADH** aus. ADH baut im **Sammelrohr** spezielle Wasserkanäle (**Aquaporine**) ein → Wasser strömt zurück ins Blut → wenig, dunkelgelb konzentrierter Urin! (Übrigens: **Alkohol hemmt ADH** — deshalb muss man nach Bier/Wein so häufig aufs WC und trocknet aus!)\n2. **RAAS (Renin-Angiotensin-Aldosteron-System):** Sinken Blutdruck oder Nierendurchblutung, setzt die Niere das Enzym **Renin** frei → über eine kurze Kaskade entsteht **Angiotensin II** (verengt Blutgefäße kräftig → Blutdruck ↑) und regt die Nebennierenrinde zur Ausschüttung von **Aldosteron** an → Niere hält verstärkt **$Na^+$ und Wasser** zurück (und scheidet $K^+$ aus) → Blutvolumen & Blutdruck stabilisieren sich!',
              analogy: 'ADH ist der „Wasser-Sparhahn“ am Sammelrohr; das RAAS ist die „Notfall-Druckregelung“, die gleichzeitig Leitungen enger stellt und Wasser im System behält!',
              takeaway: 'ADH spart gezielt Wasser über Aquaporine im Sammelrohr; das RAAS hebt über Renin → Angiotensin II → Aldosteron Blutvolumen und Blutdruck an.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Welche Wirkung hat das Hormon **ADH (Vasopressin)** am Sammelrohr der Niere?',
                options: [
                  'Es öffnet Wasserkanäle (Aquaporine), sodass mehr Wasser ins Blut zurückkehrt und der Urin konzentrierter wird',
                  'Es spült schlagartig große Mengen Wasser aus dem Körper heraus',
                  'Es baut in der Leber Glykogen zu Glukose ab',
                ],
                correct: 0,
                why: 'Genau! „Anti-diuretisch“ heißt wörtlich „gegen die Wasserausscheidung“ — ADH schützt den Körper vor Austrocknung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Lage der beiden bohnenförmigen Nieren im hinteren Bauchraum.',
              diagram: {
                type: 'preset',
                title: 'Die Nieren als Blutfilter',
                preset: 'anatomie',
                highlight: 'nieren',
              },
            },
            {
              caption: 'Vom 180-Liter-Filtrat im Glomerulus bis zu 1,5 Litern Endharn im Sammelrohr.',
              diagram: {
                type: 'flow',
                title: 'Weg des Filtrats durch ein Nephron',
                steps: [
                  '1. Glomerulus (Filtration: ~180 L/Tag)',
                  '2. Proximaler Tubulus (Glukose, Na⁺ & Wasser zurück)',
                  '3. Henle-Schleife (Konzentrierungsgradient)',
                  '4. Distaler Tubulus (Feinabgleich via Aldosteron)',
                  '5. Sammelrohr (Wassereinsparung via ADH → ~1,5 L)',
                ],
              },
            },
            {
              caption: 'Das RAAS-System stabilisiert Blutdruck und Flüssigkeitshaushalt über Gefäßverengung und Na⁺/Wasser-Rückhaltung.',
              diagram: {
                type: 'model',
                title: 'RAAS-Regelkreis (Blutdruck- & Volumen-Sicherung)',
                nodes: [
                  'Blutdruck / Volumen ↓',
                  'Niere: Renin',
                  'Angiotensin II',
                  'Gefäßverengung',
                  'Aldosteron (Na⁺ & H₂O ↑)',
                  'Blutdruck stabilisiert ↑',
                ],
                links: [
                  { from: 'Blutdruck / Volumen ↓', to: 'Niere: Renin', label: 'löst aus' },
                  { from: 'Niere: Renin', to: 'Angiotensin II', label: 'aktiviert' },
                  { from: 'Angiotensin II', to: 'Gefäßverengung', label: 'direkt' },
                  { from: 'Angiotensin II', to: 'Aldosteron (Na⁺ & H₂O ↑)', label: 'Nebenniere' },
                  { from: 'Gefäßverengung', to: 'Blutdruck stabilisiert ↑' },
                  { from: 'Aldosteron (Na⁺ & H₂O ↑)', to: 'Blutdruck stabilisiert ↑' },
                ],
              },
            },
          ],
          example: {
            problem: 'An einem 32 °C heißen Sommertag wanderst du 3 Stunden, schwitzt stark und hast deine Trinkflasche halb vergessen. Dein Urin wird abends spürbar dunkler und geringer. Erkläre die genaue Reaktion von **ADH** und **RAAS**!',
            steps: [
              'Veränderung im Blut messen: Durch starkes Schwitzen verlierst du viel Wasser und etwas Salz → das Blutvolumen sinkt leicht, und die Salzkonzentration (Osmolarität) steigt an.',
              'ADH-Antwort (Hypothalamus/Hypophyse): Osmorezeptoren messen die höhere Konzentration → **ADH** wird ausgeschüttet → im **Sammelrohr** öffnen sich **Aquaporine** → maximales Wasser strömt zurück ins Blut → Urin wird gering und dunkel konzentriert.',
              'RAAS-Antwort (Niere): Wegen des leicht gesunkenen Volumens setzt die Niere **Renin** frei → **Angiotensin II** verengt Gefäße (hält den Blutdruck stabil) und löst Durstgefühl sowie **Aldosteron** aus.',
              'Folge: Aldosteron holt verstärkt **$Na^+$ und Wasser** im distalen Tubulus zurück — der Körper überbrückt den Engpass, bis du ausreichend Wasser und Elektrolyte nachtrinkst!',
            ],
            answer: 'ADH spart über Aquaporine im Sammelrohr Wasser ein (dunkler Urin); RAAS hält über Gefäßverengung und Aldosteron (Na⁺ + Wasser) den Blutdruck stabil.',
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke in der Körper-Anatomie auf die beiden bohnenförmigen Filterorgane (**Nieren**), die dein Blut reinigen und den Wasserhaushalt steuern.',
              diagram: {
                type: 'preset',
                title: 'Lage der Nieren erkennen',
                preset: 'anatomie',
              },
              targetId: 'nieren',
              hints: ['Sie liegen paarig rechts und links im mittleren bis unteren Rückenbereich.'],
              explain: 'Die beiden Nieren reinigen das Blut über rund zwei Millionen Nephrone und steuern Elektrolyte, pH und Blutdruck mit.',
            },
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Verfolge einen Tropfen Primärharn durch ein **Nephron** — bringe die fünf Abschnitte in die exakte Reihenfolge!',
              items: [
                'Glomerulus (Filtration des Blutplasmas → Primärharn)',
                'Proximaler Tubulus (Rückresorption von Glukose, Aminosäuren & viel Wasser)',
                'Henle-Schleife (Aufbau des Konzentrierungsgradienten)',
                'Distaler Tubulus (Feinregulation von Na⁺/K⁺ u. a. durch Aldosteron)',
                'Sammelrohr (Endkonzentrierung durch ADH → Endharn)',
              ],
              hints: ['Start immer am Filter (Glomerulus), dann proximal → Henle → distal → Sammelrohr.'],
              explain: 'In genau dieser Abfolge verwandeln die Nephrone ~180 Liter Primärharn in ~1,5 Liter Endharn.',
            },
            {
              type: 'tune',
              afterBite: 1,
              prompt: 'Nieren-Bilanz-Regler: Bei einer Rückresorption (`R`) von nur 96 % verliert der Körper gefährliche 6,9 L Flüssigkeit pro Tag! Stelle Filterrate (`GFR`) und Rückresorption (`R`) so ein, dass eine normale **Endharn-Menge von ca. 1,5 L/Tag** entsteht.',
              expr: 'GFR * 1.44 * (1 - R / 100)',
              vars: [
                { name: 'GFR', label: 'Filterrate (GFR)', min: 80, max: 140, step: 5, init: 120, unit: 'ml/min' },
                { name: 'R', label: 'Rückresorption', min: 95, max: 99.5, step: 0.5, init: 96, unit: '%' },
              ],
              result: { label: 'Endharn pro Tag', unit: 'L/Tag' },
              plot: { xVar: 'R' },
              goal: {
                kind: 'target',
                value: 1.5,
                tolerance: 0.35,
                claim: 'Erreiche eine physiologische Urinmenge von 1,5 ± 0,35 L/Tag (z. B. GFR = 105–120 ml/min und R = 99 %).',
              },
              predictFirst: {
                q: 'Warum reicht schon ein scheinbar winziger Abfall der Rückresorption von 99 % auf 97 % aus, um die Urinmenge zu verdreifachen?',
                options: [
                  'Weil 3 % statt 1 % von gigantischen ~180 Litern Primärharn sofort über 5 Liter Wasserverlust pro Tag bedeuten!',
                  'Weil die Nieren dann gar kein Blut mehr filtern',
                  'Weil Primärharn nur 2 Liter pro Tag beträgt',
                ],
                correct: 0,
              },
              hints: ['Erhöhe die Rückresorption R auf 99 % (z. B. bei GFR = 105–120 ml/min: 110 × 1,44 × 0,01 = 1,58 L/Tag)!'],
              explain: 'Dieser Regler zeigt eindrucksvoll, wie präzise die ~99-%-Rückresorption im Tubulussystem arbeiten muss!',
            },
            {
              type: 'connect',
              afterBite: 2,
              prompt: 'Verbinde jeden Akteur des Wasser- und Blutdruckhaushalts mit seiner genauen Funktion.',
              nodes: [
                { id: 'adh', label: 'ADH (Vasopressin)', role: 'Hormon' },
                { id: 'renin', label: 'Renin', role: 'Enzym' },
                { id: 'ang2', label: 'Angiotensin II', role: 'Peptid' },
                { id: 'aldo', label: 'Aldosteron', role: 'Hormon' },
                { id: 'aqua', label: 'Öffnet Aquaporine im Sammelrohr', role: 'Wirkung' },
                { id: 'start_raas', label: 'Startet RAAS bei Blutdruckabfall', role: 'Wirkung' },
                { id: 'vaso', label: 'Verengt Blutgefäße kräftig', role: 'Wirkung' },
                { id: 'na_rueck', label: 'Steigert Na⁺- & Wasserrückhaltung', role: 'Wirkung' },
              ],
              edgeKinds: [{ id: 'steuert', label: 'bewirkt', tone: 'violet' }],
              expected: [
                { from: 'adh', to: 'aqua', kind: 'steuert' },
                { from: 'renin', to: 'start_raas', kind: 'steuert' },
                { from: 'ang2', to: 'vaso', kind: 'steuert' },
                { from: 'aldo', to: 'na_rueck', kind: 'steuert' },
              ],
              hints: ['ADH = Aquaporine; Renin = Startknopf des RAAS; Angiotensin II = Gefäßverengung; Aldosteron = Na⁺ zurück.'],
              explain: 'ADH und das RAAS bilden zusammen ein hochpräzises Sicherungsnetz für Flüssigkeit und Blutdruck.',
            },
            {
              type: 'scenario',
              prompt: 'Finale: Hochsommer-Tour (33 °C)! Dein Wanderfreund Jonas hat in 4 Stunden nur 300 ml getrunken, klagt über Schwindel beim Aufstehen, Kopfschmerzen, trockenen Mund und sehr dunklen, spärlichen Urin. Nutze dein Nieren- & Wasserhaushalt-Wissen!',
              start: 'n1',
              meters: [
                { id: 'hydration', label: 'Kreislauf & Hydration', init: 40, min: 0, max: 100, unit: '%' },
                { id: 'fachklarheit', label: 'Fachklarheit', init: 50, min: 0, max: 100, unit: '%' },
              ],
              nodes: [
                {
                  id: 'n1',
                  text: 'Jonas fragt verwundert: „Warum ist mein Urin so dunkel und wenig, obwohl ich so schwitze — und wäre jetzt ein kaltes Bier oder ein doppelter Espresso ideal?“',
                  choices: [
                    {
                      text: '„Dein Körper spart über ADH und RAAS verzweifelt Wasser ein (daher der dunkle Urin) — wir machen sofort Schattenpause! Kein Alkohol (hemmt ADH und entwässert zusätzlich!), sondern schluckweise Wasser plus Elektrolyte (z. B. Apfelschorle mit einer Prise Salz).“',
                      next: 'n2_good',
                      score: 2,
                      feedback: 'Erstklassig! Korrekte Erklärung von ADH/RAAS, sofortige Schattenpause und die optimale Kombination aus Wasser + Elektrolyten.',
                      effects: { hydration: 30, fachklarheit: 25 },
                    },
                    {
                      text: '„Dunkler Urin bedeutet, deine Nieren spülen Gift aus — ein kühles Bier und zügig weiter bergauf bringt den Kreislauf schon wieder in Schwung!“',
                      next: 'n2_bad',
                      score: 0,
                      feedback: 'Fehleinschätzung! Alkohol blockiert ADH (noch mehr Wasserverlust!), und Weiterlaufen in der Hitze riskiert Kreislaufkollaps oder Hitzschlag.',
                      effects: { hydration: -25, fachklarheit: -25 },
                    },
                  ],
                },
                {
                  id: 'n2_good',
                  text: 'Nach 20 Minuten im Schatten und langsamer Flüssigkeits- und Elektrolytzufuhr fühlt sich Jonas deutlich klarer. Wann wäre bei Hitzebelastung dennoch sofort ärztliche Hilfe bzw. der Notruf 112 (144 CH) nötig?',
                  choices: [
                    {
                      text: 'Sobald Warnzeichen wie anhaltende Verwirrtheit, Benommenheit, Erbrechen (Flüssigkeit bleibt nicht drin), sehr heiße trockene Haut oder Kreislaufkollaps auftreten — das deutet auf schweren Flüssigkeitsmangel oder Hitzschlag hin!',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Perfekt! Du erkennst zuverlässig den Übergang von milder Dehydration zum medizinischen Notfall.',
                      effects: { hydration: 30, fachklarheit: 25 },
                    },
                    {
                      text: 'Bei Hitzebelastung ist ein Arzt nie nötig — einfach weiter im Schatten schlafen lassen, selbst wenn jemand verwirrt oder nicht mehr ansprechbar wird.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Gefährlich: Verwirrtheit oder Bewusstseinstrübung in der Hitze sind absolute Notfall-Alarmzeichen (Hitzschlag)!',
                      effects: { hydration: -15, fachklarheit: -15 },
                    },
                  ],
                },
                {
                  id: 'n2_bad',
                  text: 'Nach wenigen Minuten wird Jonas im Stehen schwarz vor Augen und er muss sich sofort hinsetzen. Wie lenkst du das Ruder jetzt richtig herum?',
                  choices: [
                    {
                      text: 'Ab in den Schatten, Beine leicht hochlagern, kein Alkohol, stattdessen langsam Wasser + Elektrolyte trinken lassen — und bei anhaltendem Schwindel, Erbrechen oder Verwirrtheit sofort den Notruf 112 (144 CH) rufen!',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Rettung! Schatten, Lagerung, Wasser + Elektrolyte und klares Achten auf Notfall-Warnzeichen sind genau richtig.',
                      effects: { hydration: 30, fachklarheit: 20 },
                    },
                    {
                      text: 'Ihn sofort zwingen, aufzustehen und schnell bis ins Tal zu joggen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Gefährlich — bei Volumenmangel und Schwindel droht ein schwerer Sturz oder Hitzekollaps!',
                      effects: { hydration: -20, fachklarheit: -20 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Souverän gelöst! Du verbindest Nierenphysiologie (ADH, RAAS, Elektrolyte) mit umsichtiger, sicherer Hitze-Prävention.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Lehre: Dunkler Urin + Schwindel = ADH-Sparmodus & Volumenmangel → Schatten, Wasser + Elektrolyte, kein Alkohol, bei Warnzeichen Notruf!',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Flüssigkeitsmangel in der Hitze erfordert Pause, Kühlung und Elektrolyte — probiere den Durchlauf gern noch einmal!',
                  choices: [],
                },
              ],
              hints: ['Dunkler Urin = ADH spart Wasser; Alkohol hemmt ADH; Wasser + Elektrolyte + Schatten helfen; Verwirrtheit/Kollaps = Notfall!'],
              explain: 'Das Verständnis von ADH, Elektrolyten und Blutvolumen hilft im Alltag, Dehydration früh zu erkennen und richtig zu handeln.',
            },
          ],
        }),
      },
    ],
    test: makeSet('smed-st3-test', now, {
      kind: 'general',
      topic: 'Stufentest 3: Verdauung, Stoffwechsel & Nieren',
      intro: 'Prüfe dein vernetztes Wissen aus Stufe 3: Verdauungsenzyme & Resorption, Leber/Galle/Pankreas, Zellatmung & ATP sowie Nephron, ADH und RAAS.',
      labs: [],
      tasks: [
        {
          type: 'order',
          prompt: 'Bringe die **4 Stufen der aeroben Zellatmung** in die korrekte biochemische Reihenfolge.',
          items: [
            'Glykolyse im Zytoplasma (ohne O₂ → 2 Pyruvat + 2 ATP)',
            'Pyruvat-Oxidation (Übergang ins Mitochondrium → Acetyl-CoA)',
            'Citratzyklus in der Mitochondrien-Matrix (CO₂ + NADH/FADH₂)',
            'Atmungskette an der inneren Mitochondrienmembran (O₂ + ~26–28 ATP)',
          ],
          hints: ['Glykolyse → Pyruvat-Oxidation → Citratzyklus → Atmungskette.'],
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Funktion dem richtigen Organ aus Stufe 3 zu.',
          groups: ['Leber & Galle', 'Bauchspeicheldrüse (Pankreas)', 'Nieren (Nephron)'],
          items: [
            { text: 'Empfängt Darmblut über die Pfortader, entgiftet Ammoniak zu Harnstoff und speichert Glykogen', group: 0 },
            { text: 'Schüttet Insulin (senkt Blutzucker) und Glukagon (hebt Blutzucker) aus', group: 1 },
            { text: 'Filtert ~180 L Primärharn pro Tag (GFR) und resorbiert ~99 % im Tubulussystem zurück', group: 2 },
            { text: 'Bildet Gallensäuren, die Nahrungsfette im Dünndarm emulgieren', group: 0 },
            { text: 'Neutralisiert mit Bicarbonat die Magensäure im Zwölffingerdarm und liefert Lipase/Trypsin', group: 1 },
            { text: 'Steuert über Renin (RAAS) und ADH-Empfindlichkeit Blutdruck, Wasser & Elektrolyte', group: 2 },
          ],
          hints: ['Pfortader/Galle = Leber; Insulin/Bicarbonat = Pankreas; GFR/RAAS/ADH = Nieren.'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze die drei Schlüsselbegriffe zu Enzymen und Hormonen aus Stufe 3.',
          text: 'Fette werden im Dünndarm durch {{1}} gespalten; das Hormon {{2}} öffnet Körperzellen für Glukose und senkt den Blutzucker; und das Hormon {{3}} baut Wasserkanäle (Aquaporine) ins Nieren-Sammelrohr ein.',
          gaps: [['Lipase', 'Pankreaslipase'], ['Insulin'], ['ADH', 'Vasopressin']],
          distractors: ['Pepsin', 'Glukagon'],
          hints: ['1: Fett-Enzym; 2: Betazellen-Hormon; 3: Anti-Diuretisches Hormon.'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den einen fachlichen Irrtum in diesen vier Aussagen zu Stoffwechsel und Nieren.',
          steps: [
            'Im Dünndarm sorgen Falten, Zotten und Mikrovilli für eine riesige Resorptionsfläche.',
            'Die aerobe Zellatmung gewinnt pro Glukosemolekül rund 30–32 ATP, die rein anaerobe Glykolyse nur 2 ATP.',
            'Gesunde Nieren lassen große Bluteiweiße und rote Blutkörperchen absichtlich komplett in den Urin durchlaufen, damit das Blut dünnflüssiger wird.',
            'Im RAAS-System führt Angiotensin II zu Gefäßverengung und regt über Aldosteron die Rückhaltung von Natrium und Wasser an.',
          ],
          errorIndex: 2,
          fixes: [
            'Gesunde Nieren halten Blutzellen und große Proteine (wie Albumin) am Glomerulus-Filter streng im Blut zurück — ihr Auftreten im Urin ist ein medizinisches Warnzeichen.',
            'Mikrovilli kommen ausschließlich in der Luftröhre vor.',
            'Aldosteron senkt den Blutdruck durch massive Natrium-Ausscheidung.',
          ],
          correctFix: 0,
          hints: ['Prüfe, was der Glomerulus-Filter der Niere durchlässt und was streng im Blut bleiben muss!'],
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Verdauung, Zellatmung und Wasserhaushalt sind korrekt?',
          options: [
            'Gallensäuren sind Emulgatoren (keine Enzyme), die in der Leber gebildet und in der Gallenblase gespeichert werden.',
            'Laktat ist kein toxischer Abfall, sondern kann von Herzmuskel und Leber (Cori-Zyklus) wiederverwertet werden.',
            'Kalium (K⁺) muss im Blut eng reguliert werden, weil starke Abweichungen Herzrhythmusstörungen auslösen können.',
            'Die Magensäure wird erst im Dickdarm gebildet, um Ballaststoffe zu zersetzen.',
          ],
          correct: [0, 1, 2],
          hints: ['Drei Aussagen sind exakt richtig; eine verwechselt Magen und Dickdarm.'],
        },
      ],
    }),
    project: {
      title: 'Stufen-Projekt 3: Stoffwechsel- & Flüssigkeitsprotokoll eines ganzen Tages',
      brief: 'Begleite eine fiktive Person durch drei Phasen eines aktiven Tages (Frühstück → 30 Minuten zügiger Dauerlauf mit Endspurt → heiße Nachmittags-Erholung) und verbinde Verdauung, Leber/Pankreas, Zellatmung und Nierenregulation zu einem runden Gesamtbild!',
      steps: [
        'Frühstück (Vollkornbrot mit Käse & Butter): Nenne für Kohlenhydrate, Eiweiß und Fett jeweils das zentrale Verdauungsenzym, den Hauptwirkungsort, die Rolle von Galle/Bicarbonat sowie den Weg der Nährstoffe über Dünndarmzotten und Pfortader zur Leber.',
        'Blutzucker-Waage: Erkläre, welches Pankreas-Hormon direkt nach dem Frühstück dominiert (und was die Leber mit überschüssiger Glukose macht) — und welches Hormon Stunden später beim Sport übernimmt.',
        'Energie beim Dauerlauf vs. Endspurt: Vergleiche die aerobe Zellatmung (4 Stationen, ~30–32 ATP) während des lockeren Laufs mit der anaeroben Glykolyse (2 ATP + Laktat) im letzten 200-m-Sprint samt Verwertung des Laktats.',
        'Wasser- & Elektrolythaushalt nach dem Schwitzen: Beschreibe das Zusammenspiel von GFR, 99-%-Rückresorption, ADH (Aquaporine) und RAAS (Renin → Angiotensin II → Aldosteron) sowie die Bedeutung von Na⁺ und K⁺.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Verdauungsenzyme (Amylase, Pepsin/Trypsin, Lipase), Galle/Bicarbonat & Dünndarm/Pfortader präzise', points: 3 },
        { criterion: 'Blutzuckerregulation mit Insulin, Glukagon & Leber-Glykogenspeicher korrekt gegenübergestellt', points: 2 },
        { criterion: 'Aerobe Zellatmung (~30–32 ATP) vs. anaerobe Glykolyse (2 ATP + Laktat/Cori-Zyklus) sauber erklärt', points: 3 },
        { criterion: 'Nephron (GFR/Rückresorption), Elektrolyte (Na⁺/K⁺), ADH & RAAS stimmig angewendet', points: 2 },
      ],
      solution:
        'Muster-Tagesprotokoll:\n1. Frühstück & Verdauung: Speichel- und Pankreas-Amylase spalten die Vollkorn-Stärke zu Glukose; Magensäure + Pepsin sowie Pankreas-Trypsin zerlegen das Käse-Eiweiß zu Aminosäuren; Gallensäuren (aus der Leber, gespeichert in der Gallenblase) emulgieren das Butterfett, damit Pankreas-Lipase es in Fettsäuren + Glycerin spaltet, während Bicarbonat die Magensäure neutralisiert. Über Falten, Zotten und Mikrovilli des Dünndarms gelangen Glukose und Aminosäuren über die Pfortader zuerst zur Leber.\n2. Blutzucker-Waage: Nach dem Essen schütten die Betazellen des Pankreas Insulin aus → Zellen nehmen Glukose auf, die Leber speichert überschüssige Glukose als Glykogen. Stunden später beim Laufen schütten Alphazellen Glukagon aus → die Leber löst Glykogen auf und hält den Blutzucker stabil.\n3. Dauerlauf vs. Endspurt: Beim gleichmäßigen Lauf reicht der O₂-Nachschub für die aerobe Zellatmung (Glykolyse → Pyruvat-Oxidation → Citratzyklus → Atmungskette mit ~30–32 ATP/Glukose). Im kurzen Endspurt schaltet der Muskel die schnelle anaerobe Glykolyse (2 ATP/Glukose + Laktat) dazu; das Laktat wird anschließend von Herz, Muskeln und Leber (Cori-Zyklus) recycelt.\n4. Wasser & Nieren: Die Nieren filtern täglich ~180 L Primärharn (GFR ~120 ml/min) und holen ~99 % im Tubulussystem zurück. Durch das Schwitzen steigt die Blutkonzentration leicht an: ADH öffnet Aquaporine im Sammelrohr (konzentrierter Urin), und das RAAS (Renin → Angiotensin II → Aldosteron) hält Blutdruck sowie Na⁺/Wasser stabil, während K⁺ eng für die Herzfunktion reguliert bleibt.',
    },
  };

  return [s1, s2, s3];
}
