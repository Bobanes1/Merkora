import { taskList } from './practice';
import { mastered, type Lesson, type NextIdea, type Skill } from './skills';
import { buildAccountingSkill } from './starters/accounting';
import { buildAiMlSkill } from './starters/aiMl';
import { buildAlgorithmsSkill } from './starters/algorithms';
import { buildAstronomySkill } from './starters/astronomy';
import { STARTER_VERSION, type StarterSkillMeta } from './starters/common';
import { buildEconMicroSkill } from './starters/econMicro';
import { buildElectronicsSkill } from './starters/electronics';
import { buildExcelMasterySkill } from './starters/excelMastery';
import { buildFinanceSkill } from './starters/finance';
import { buildGeoEuropeSkill } from './starters/geoEurope';
import { buildHistoryAntiquitySkill } from './starters/historyAntiquity';
import { buildHistoryColdWarSkill } from './starters/historyColdWar';
import { buildHistoryFrenchRevSkill } from './starters/historyFrenchRev';
import { buildHistoryWw1Skill } from './starters/historyWw1';
import { buildHistoryWw2Skill } from './starters/historyWw2';
import { buildJavaSkill } from './starters/java';
import { buildJavascriptSkill } from './starters/javascript';
import { buildEnglishSkill, buildFrenchSkill, buildItalianSkill, buildSpanishSkill } from './starters/language';
import { buildLawDachSkill } from './starters/lawDach';
import { buildLinuxBashSkill } from './starters/linuxBash';
import { buildLogicSkill } from './starters/logic';
import { buildMathCalculusSkill } from './starters/mathCalculus';
import { buildMedicineSkill } from './starters/medicine';
import {
  buildHistoryMini,
  buildLearningMini,
  buildMusicMini,
  buildNetworkMini,
  buildSqlMini,
} from './starters/minis';
import { buildMusicMasterySkill } from './starters/musicMastery';
import { buildPsychClinicalSkill } from './starters/psychClinical';
import { buildPsychCognitiveSkill } from './starters/psychCognitive';
import { buildPsychPositiveSkill } from './starters/psychPositive';
import { buildPsychSocialSkill } from './starters/psychSocial';
import { buildPythonSkill } from './starters/python';
import { buildRStudioSkill, buildVsCodeGitSkill } from './starters/software';
import { buildSqlMasterySkill } from './starters/sqlMastery';
import { buildStatsSkill } from './starters/stats';
import { buildBiologySkill, buildChemistrySkill, buildPhysicsSkill } from './starters/stem';

export type { StarterSkillMeta };
export { STARTER_VERSION };

export const STARTER_SKILLS: StarterSkillMeta[] = [
  {
    id: 'starter-python',
    title: 'Python Komplettkurs',
    domain: 'java',
    minutes: 'ca. 12–18 Std.',
    badge: '6 Stufen · Live-Python',
    desc: 'Von Variablen, f-Strings, Schleifen, Listen & Dictionaries über Funktionen, OOP, Dateien, JSON, Regex, Generatoren & Dekoratoren bis Datenanalyse, Type Hints, pytest & APIs — mit Live-Traces und echten Python-Tests.',
    highlights: ['6 Stufen · 24 Lektionen', 'Echte Python-Tests, OOP & Regex', 'Datenanalyse, pytest & Architektur'],
    build: (now = Date.now()) => buildPythonSkill(now),
  },
  {
    id: 'starter-java',
    title: 'Java Komplettkurs',
    domain: 'java',
    minutes: 'ca. 14–18 Std.',
    badge: '6 Stufen · Echter Java-Runner',
    desc: 'Typen, Kontrollfluss, Methoden, Strings & Arrays, OOP, Collections, Generics & Exceptions bis Lambdas, Streams, Records, JUnit-Testing, Concurrency & JVM-Architektur.',
    highlights: ['6 Stufen · 24 Lektionen', 'Echter Java-Runner & Traces', 'OOP, Streams, Testing & JVM'],
    build: (now = Date.now()) => buildJavaSkill(now),
  },
  {
    id: 'starter-javascript',
    title: 'JavaScript & Modernes Web',
    domain: 'java',
    minutes: 'ca. 12–16 Std.',
    badge: '6 Stufen · Live-JS-Runner',
    desc: 'Variablen, Funktionen, Arrays & Objekte, Scope, Closures & Klassen, Async/Await & Event Loop, DOM, Events & State bis TypeScript-Brücke, Testing & Web-Sicherheit.',
    highlights: ['6 Stufen · 24 Lektionen', 'Live-JS-Runner & Event-Loop-Traces', 'DOM, Async, TypeScript & Security'],
    build: (now = Date.now()) => buildJavascriptSkill(now),
  },
  {
    id: 'starter-sql-mastery',
    title: 'SQL & Relationale Datenbanken',
    domain: 'java',
    minutes: 'ca. 12–16 Std.',
    badge: '6 Stufen · Echtes SQLite',
    desc: 'SELECT, WHERE & Aggregationen, alle JOIN-Typen, Unterabfragen, CTEs & Window Functions, Schema-Design & Normalisierung (1NF–3NF) bis Indizes, EXPLAIN, ACID & SQL-Sicherheit.',
    highlights: ['6 Stufen · 24 Lektionen', 'Echtes SQLite direkt im Browser', 'JOINs, CTEs, Window Functions & Indizes'],
    build: (now = Date.now()) => buildSqlMasterySkill(now),
  },
  {
    id: 'starter-linux-bash',
    title: 'Linux, Terminal & Bash-Scripting',
    domain: 'software',
    minutes: 'ca. 12–16 Std.',
    badge: '6 Stufen · Terminal-Sandbox',
    desc: 'Dateisystem, Pipes, grep/awk/sed & Umleitungen, Rechte, Benutzer & Prozesse, robustes Bash-Scripting, SSH, Netzwerk, systemd, Container, Profi-Git & DevOps-Sicherheit.',
    highlights: ['6 Stufen · 24 Lektionen', 'Interaktive Terminal-Sandbox', 'Pipes, Bash-Skripte, systemd & DevOps'],
    build: (now = Date.now()) => buildLinuxBashSkill(now),
  },
  {
    id: 'starter-algorithms',
    title: 'Algorithmen & Datenstrukturen',
    domain: 'java',
    minutes: 'ca. 14–18 Std.',
    badge: '6 Stufen · Algo-Labor',
    desc: 'Big-O-Laufzeit, Stacks, Queues & Linked Lists, binäre Suche, Sortieren & Hashing, Rekursion & Bäume, Graphen (BFS/DFS/Dijkstra), Dynamische Programmierung, Greedy, Strings & NP.',
    highlights: ['6 Stufen · 24 Lektionen', 'Algo-Labor & Live-Code-Tests', 'Graphen, DP, Greedy & Systemdesign'],
    build: (now = Date.now()) => buildAlgorithmsSkill(now),
  },
  {
    id: 'starter-math-calculus',
    title: 'Höhere Mathematik: Analysis & Lineare Algebra',
    domain: 'math',
    minutes: 'ca. 14–18 Std.',
    badge: '6 Stufen · Plots & Labore',
    desc: 'Funktionen, Folgen & Grenzwerte, Differenzialrechnung & Kurvendiskussion, Integralrechnung, Vektoren & Analytische Geometrie, Matrizen, LGS & Determinanten bis partielle Ableitungen & DGLs.',
    highlights: ['6 Stufen · 24 Lektionen', 'Interaktive Funktions-Plots & Labore', 'Analysis, Vektoren, Matrizen & DGLs'],
    build: (now = Date.now()) => buildMathCalculusSkill(now),
  },
  {
    id: 'starter-excel-mastery',
    title: 'Excel & Tabellenkalkulation meistern',
    domain: 'software',
    minutes: 'ca. 12–16 Std.',
    badge: '6 Stufen · Live-Tabellen',
    desc: 'Zellbezüge & Basisformeln, WENN/SUMMEWENNS, Text-/Datums- & Datenbereinigung, SVERWEIS, XVERWEIS & Dynamische Arrays, PivotTables & Power Query bis Finanzmodelle & Dashboards.',
    highlights: ['6 Stufen · 24 Lektionen', 'Live-Tabellen & Formel-Checks', 'XVERWEIS, PivotTables & Finanzmodelle'],
    build: (now = Date.now()) => buildExcelMasterySkill(now),
  },
  {
    id: 'starter-medicine',
    title: 'Medizin, Anatomie & Gesundheit',
    domain: 'general',
    minutes: 'ca. 12–16 Std.',
    badge: '6 Stufen · Anatomie & Fälle',
    desc: 'Zelle, Gewebe & Bewegungsapparat, Herz-Kreislauf & Atmung, Verdauung, Stoffwechsel & Nieren, Nervensystem & Hormone, Immunologie & Pharmakologie bis Diagnostik, Prävention & Notfallmedizin.',
    highlights: ['6 Stufen · 24 Lektionen', 'Anatomie-Grafiken & klinische Fälle', 'Physiologie, Pharmakologie & Erste Hilfe'],
    build: (now = Date.now()) => buildMedicineSkill(now),
  },
  {
    id: 'starter-astronomy',
    title: 'Astronomie & Astrophysik',
    domain: 'math',
    minutes: 'ca. 12–16 Std.',
    badge: '6 Stufen · Kosmos-Labore',
    desc: 'Sonnensystem, Kepler-Bahnen & Himmelsmechanik, Licht, Spektroskopie & Teleskope, Sonne & Sternentwicklung, Schwarze Löcher & Relativität, Galaxien, Dunkle Materie, Kosmologie & Raumfahrt.',
    highlights: ['6 Stufen · 24 Lektionen', 'Interaktive Kosmos-Labore & Plots', 'Sterne, Relativität, Exoplaneten & Kosmos'],
    build: (now = Date.now()) => buildAstronomySkill(now),
  },
  {
    id: 'starter-logic',
    title: 'Digitaltechnik & Logikgatter',
    domain: 'java',
    minutes: 'ca. 2–3 Std.',
    badge: 'Logik-Labor',
    desc: 'Binär- & Hexadezimalsystem, Grundgatter, Addierer, De Morgan, Flip-Flops/RAM, Multiplexer & CPU-Pipelining mit Labor und Grafiken.',
    highlights: ['3 Stufen · 9 Lektionen', 'Eingebautes Logik-Labor', 'CPU, Speicher & Pipelining'],
    build: (now = Date.now()) => buildLogicSkill(now),
  },
  {
    id: 'starter-stats',
    title: 'Statistik & Wahrscheinlichkeit',
    domain: 'math',
    minutes: 'ca. 2–3 Std.',
    badge: 'Mathe-Labore',
    desc: 'Laplace, Bayes, Lage- & Streumaße, Binomial- & Normalverteilung, z-Werte, Konfidenzintervalle, Hypothesentests & Korrelation vs. Kausalität.',
    highlights: ['3 Stufen · 9 Lektionen', 'Würfel-, Bayes- & Gauß-Labor', 'Tests, Intervalle & Statistik-Fallen'],
    build: (now = Date.now()) => buildStatsSkill(now),
  },
  {
    id: 'starter-finance',
    title: 'Börse & Finanzen verstehen',
    domain: 'general',
    minutes: 'ca. 2–3 Std.',
    badge: 'Praxis & Formel-Labor',
    desc: 'Aktien, ETFs, Anleihen & Inflation, Orderbuch, Limit/Stop-Loss, KGV/TER, Zinseszins, Sparplan & Rebalancing, Asset-Allocation und Anleger-Fallen.',
    highlights: ['3 Stufen · 9 Lektionen', 'Spread- & Zinseszins-Labor', 'Portfolio-Praxis & Szenarien'],
    build: (now = Date.now()) => buildFinanceSkill(now),
  },
  {
    id: 'starter-physics',
    title: 'Physik: Mechanik, Wellen & Optik',
    domain: 'math',
    minutes: 'ca. 2–3 Std.',
    badge: 'Physik-Labor',
    desc: 'Schiefer Wurf, Pendel, Newtons Gesetze & Impuls, Wellen, Interferenz & Doppler-Effekt, Linsen, Stromkreis/Ohm, Induktion & Wärmelehre.',
    highlights: ['3 Stufen · 9 Lektionen', 'Wurf-, Pendel-, Wellen- & Optik-Labor', 'Mechanik, Optik & E-Lehre'],
    build: (now = Date.now()) => buildPhysicsSkill(now),
  },
  {
    id: 'starter-chemistry',
    title: 'Chemie: Moleküle, Gleichungen & pH',
    domain: 'general',
    minutes: 'ca. 2–3 Std.',
    badge: 'Chemie-Labor & 3D',
    desc: 'VSEPR-Dipole in 3D, Periodensystem & Bindungen, Molmasse, Gleichungen, Redox, pH-Titration, Gleichgewicht, Enthalpie & Organische Chemie.',
    highlights: ['3 Stufen · 9 Lektionen', '3D-Moleküle & Titrations-Labor', 'Redox, Gleichgewicht & Organik'],
    build: (now = Date.now()) => buildChemistrySkill(now),
  },
  {
    id: 'starter-biology',
    title: 'Humanbiologie & Genetik in 3D',
    domain: 'general',
    minutes: 'ca. 2–3 Std.',
    badge: '3D-Modelle',
    desc: 'Zelle, DNA & Proteinbiosynthese, Herz-Kreislauf, Gehirn & Synapsen in 3D, Immunsystem, Stoffwechsel (ATP) und Mendel-Genetik.',
    highlights: ['3 Stufen · 9 Lektionen', 'Interaktive 3D-Anatomie', 'Immunsystem, ATP & Genetik'],
    build: (now = Date.now()) => buildBiologySkill(now),
  },
  {
    id: 'starter-spanish',
    title: 'Spanisch A0–B2 — Von Null bis fließend',
    domain: 'language',
    minutes: 'ca. 25–40 Std. + Übung',
    badge: 'A0–B2 · Sprachmodus',
    desc: 'Echter Einstieg bei Null (A0) ohne Vorkenntnisse bis B2-Sprachflüssigkeit: Aussprache, Alltag, Reisen, Vergangenheit, Subjuntivo & Weltspanisch — mit regelmäßiger Wiederholung und Stufentests zum Überspringen bekannter Stufen.',
    highlights: ['10 Stufen · 60 Lektionen', 'Start bei Null (A0) ohne Vorkenntnisse', 'Sprachmodus: Hören, Sprechen & Dialoge'],
    build: (now = Date.now()) => buildSpanishSkill(now),
  },
  {
    id: 'starter-french',
    title: 'Französisch A0–B2 — Von Null bis fließend',
    domain: 'language',
    minutes: 'ca. 25–40 Std. + Übung',
    badge: 'A0–B2 · Sprachmodus',
    desc: 'Echter Einstieg bei Null (A0) ohne Vorkenntnisse bis B2-Sprachflüssigkeit: Laute & Liaison, Bistro, Alltag, Passé composé vs. Imparfait, Subjonctif & gesprochenes Französisch — mit regelmäßiger Wiederholung und Stufentests zum Überspringen.',
    highlights: ['10 Stufen · 60 Lektionen', 'Start bei Null (A0) ohne Vorkenntnisse', 'Sprachmodus: Hören, Sprechen & Dialoge'],
    build: (now = Date.now()) => buildFrenchSkill(now),
  },
  {
    id: 'starter-english',
    title: 'Englisch A0–B2/C1 — Von Null bis verhandlungssicher',
    domain: 'language',
    minutes: 'ca. 25–40 Std. + Übung',
    badge: 'A0–C1 · Sprachmodus',
    desc: 'Echter Einstieg bei Null (A0) ohne Vorkenntnisse bis B2/C1-Verhandlungssicherheit: Grundwortschatz, Alltag, Phrasal Verbs, DACH-Stolperfallen, Business-Meetings & C1-Nuancen — mit regelmäßiger Wiederholung und Stufentests zum direkten Überspringen.',
    highlights: ['10 Stufen · 60 Lektionen', 'Start bei Null (A0) ohne Vorkenntnisse', 'Sprachmodus: Hören, Sprechen & Dialoge'],
    build: (now = Date.now()) => buildEnglishSkill(now),
  },
  {
    id: 'starter-italian',
    title: 'Italienisch A0–B2 — Von Null bis fließend',
    domain: 'language',
    minutes: 'ca. 25–40 Std. + Übung',
    badge: 'A0–B2 · Sprachmodus',
    desc: 'Echter Einstieg bei Null (A0) ohne Vorkenntnisse bis B2-Sprachflüssigkeit: Aussprache & Rhythmus, Caffè, Alltag, Passato Prossimo, Imperfetto, ci/ne, Congiuntivo & Periodo Ipotetico — mit regelmäßiger Wiederholung und Stufentests zum Überspringen.',
    highlights: ['10 Stufen · 60 Lektionen', 'Start bei Null (A0) ohne Vorkenntnisse', 'Sprachmodus: Hören, Sprechen & Dialoge'],
    build: (now = Date.now()) => buildItalianSkill(now),
  },
  {
    id: 'starter-music-mastery',
    title: 'Klavier, Gehör & Musiktheorie',
    domain: 'music',
    minutes: 'ca. 3–4 Std.',
    badge: 'Klavier & Noten',
    desc: 'Vom ersten C bis zum freien Begleiten & Improvisieren: Klaviatur, Violin- & Bassschlüssel, Intervalle, Quintenzirkel, Pop-Akkorde, Septakkorde, Blues & Pentatonik.',
    highlights: ['4 Stufen · 12 Lektionen', 'Spielbares Klavier & Notenblatt', 'Akkorde, Groove & Improvisation'],
    build: (now = Date.now()) => buildMusicMasterySkill(now),
  },
  {
    id: 'starter-vscode-git',
    title: 'VS Code, Debugger & Git',
    domain: 'software',
    minutes: 'ca. 2–3 Std.',
    badge: 'Software & IDE',
    desc: 'VS-Code-Oberfläche, Multi-Cursor & Shortcuts, Breakpoints im Debugger, Git-Commits, Branches, Diff/Revert, Merge-Konflikte & Pull Requests sicher beherrschen.',
    highlights: ['3 Stufen · 9 Lektionen · Stufen-Tests', 'VS-Code-Hotspots, Debugger & Git-Graph', 'Merge-Konflikte & Team-Workflow'],
    build: (now = Date.now()) => buildVsCodeGitSkill(now),
  },
  {
    id: 'starter-rstudio',
    title: 'RStudio & Statistik-Workflow',
    domain: 'software',
    minutes: 'ca. 2–3 Std.',
    badge: 'Data & R',
    desc: 'Die 4 RStudio-Quadranten, Shortcuts, Data Frames, .Rproj-Projekte, Fehlerdiagnose, dplyr-Pipes, ggplot2-Diagramme und Berichte mit Quarto/R Markdown.',
    highlights: ['3 Stufen · 9 Lektionen · Stufen-Tests', 'RStudio-Hotspots, Pipes & ggplot2', 'Reproduzierbarer Analyse-Workflow'],
    build: (now = Date.now()) => buildRStudioSkill(now),
  },
  {
    id: 'starter-ww1',
    title: 'Der Erste Weltkrieg (1914–1918)',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: 'Geschichte & Atlas',
    desc: 'Pulverfass Europa 1871–1914, Julikrise, Schützengraben & Materialschlachten, Heimatfront, Epochenjahr 1917/18, Versailles & Völkerbund.',
    highlights: ['4 Stufen · 12 Lektionen', 'Europa-Atlas & Zeitleiste', 'Quellenkritik & Stufentests'],
    build: (now = Date.now()) => buildHistoryWw1Skill(now),
  },
  {
    id: 'starter-ww2',
    title: 'Der Zweite Weltkrieg (1939–1945)',
    domain: 'general',
    minutes: 'ca. 3,5–4,5 Std.',
    badge: 'Geschichte & Quellen',
    desc: 'Krise Weimars & NS-Machtergreifung, Appeasement, Krieg in Europa & im Pazifik, Shoah, europäischer Widerstand, Befreiung 1945, Nürnberg & Grundgesetz.',
    highlights: ['4 Stufen · 12 Lektionen', 'Karten, Zeitleiste & Quellen', 'Erinnerungskultur & Stufentests'],
    build: (now = Date.now()) => buildHistoryWw2Skill(now),
  },
  {
    id: 'starter-cold-war',
    title: 'Der Kalte Krieg (1945–1991)',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: 'Geopolitik & Zeitleiste',
    desc: 'Jalta, Eiserner Vorhang, NATO vs. Warschauer Pakt, Berliner Mauer, Kubakrise, Space Race, Vietnam, Ostpolitik, Perestroika & Mauerfall 1989.',
    highlights: ['4 Stufen · 12 Lektionen', 'Kubakrise-Szenario & Atlas', 'Ost-West-Konflikt & Stufentests'],
    build: (now = Date.now()) => buildHistoryColdWarSkill(now),
  },
  {
    id: 'starter-antiquity',
    title: 'Antike: Griechenland & das Römische Reich',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: 'Antike & Atlas',
    desc: 'Griechische Polis, Demokratie & Sparta, Philosophie & Alexander der Große bis zur Römischen Republik, Hannibal, Caesar, Pax Romana & 476 n. Chr.',
    highlights: ['4 Stufen · 12 Lektionen', 'Mittelmeer-Atlas & Zeitleiste', 'Polis, Republik & Kaiserzeit'],
    build: (now = Date.now()) => buildHistoryAntiquitySkill(now),
  },
  {
    id: 'starter-french-rev',
    title: 'Aufklärung, Französische Revolution & Napoleon',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: 'Quellen & Geschichte',
    desc: 'Absolutismus & Aufklärung, Ständegesellschaft, Sturm auf die Bastille 1789, Menschenrechte, Republik & Terreur bis Napoleon, Code Civil & Wiener Kongress.',
    highlights: ['4 Stufen · 12 Lektionen', 'Quellen-Sezierer & Europakarte', '1700–1815 kompakt & tief'],
    build: (now = Date.now()) => buildHistoryFrenchRevSkill(now),
  },
  {
    id: 'starter-psych-clinical',
    title: 'Klinische Psychologie & Mentale Gesundheit',
    domain: 'general',
    minutes: 'ca. 3,5–4,5 Std.',
    badge: 'ICD-11 & Edukation',
    desc: 'Biopsychosoziales Modell, Diagnostik nach ICD-11, Angst & Exposition, Zwang (ERP), Depression, Burnout, Trauma/PTBS, Schlaf, KVT & Erste Hilfe für die Psyche.',
    highlights: ['4 Stufen · 12 Lektionen', 'Evidenzbasiert nach ICD-11', 'KVT, Stress & DACH-Hilfsnetz'],
    build: (now = Date.now()) => buildPsychClinicalSkill(now),
  },
  {
    id: 'starter-psych-positive',
    title: 'Positive Psychologie, Wohlbefinden & Resilienz',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: 'PERMA & Flow',
    desc: 'Seligmans PERMA-Modell, Hedonische Adaptation, Flow, VIA-Charakterstärken, Selbstbestimmung (SDT), Resilienz, Growth Mindset, Selbstmitgefühl & WOOP.',
    highlights: ['4 Stufen · 12 Lektionen', 'PERMA, Flow & Charakterstärken', 'Resilienz & Gewohnheiten'],
    build: (now = Date.now()) => buildPsychPositiveSkill(now),
  },
  {
    id: 'starter-psych-cognitive',
    title: 'Kognitive Psychologie, Gedächtnis & Denkfehler',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: 'Stroop- & Bias-Labor',
    desc: 'Wahrnehmung & Gestaltgesetze, System 1 & 2, Stroop-Effekt, Arbeitsgedächtnis, Active Recall, falsche Erinnerungen, Basisraten, Framing, Prospect Theory & Fehlschlüsse.',
    highlights: ['4 Stufen · 12 Lektionen', 'Stroop-, Anker- & Framing-Labor', 'Gedächtnis & Kritisches Denken'],
    build: (now = Date.now()) => buildPsychCognitiveSkill(now),
  },
  {
    id: 'starter-psych-social',
    title: 'Sozialpsychologie, Kommunikation & Verhandlung',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: '4-Ohren- & GFK-Labor',
    desc: '4-Ohren-Modell, GFK & SBI-Feedback, Asch, Milgram, Bystander-Effekt, Groupthink, kognitive Dissonanz, Cialdini, Glasls Eskalationsstufen & Harvard-Verhandeln.',
    highlights: ['4 Stufen · 12 Lektionen', '4-Ohren- & GFK-Labor', 'Gruppendynamik & Verhandlung'],
    build: (now = Date.now()) => buildPsychSocialSkill(now),
  },
  {
    id: 'starter-geo-europe',
    title: 'Geografie Europas & des DACH-Raums',
    domain: 'general',
    minutes: 'ca. 3–4 Std.',
    badge: 'DACH- & Europa-Atlas',
    desc: 'Alle 16 deutschen Bundesländer, DACH-Großlandschaften, Schweiz & Österreich, Europas Staaten & Hauptstädte, Flüsse, Gebirge, Meere, Klimazonen & Blaue Banane.',
    highlights: ['4 Stufen · 12 Lektionen', 'Interaktiver DACH- & Europa-Atlas', 'Länder, Flüsse, Klima & Relief'],
    build: (now = Date.now()) => buildGeoEuropeSkill(now),
  },
  {
    id: 'starter-econ-micro',
    title: 'Volkswirtschaft & Märkte verstehen (VWL)',
    domain: 'general',
    minutes: 'ca. 4–5 Std.',
    badge: 'Markt-Labor',
    desc: 'Knappheit, Angebot & Nachfrage, Elastizität, Steuern & DWL, Mietdeckel, Monopole, Spieltheorie, Externalitäten, BIP, Inflation, EZB/SNB-Geldpolitik & Welthandel.',
    highlights: ['4 Stufen · 12 Lektionen', 'Interaktives Markt-Labor', 'Mikro, Makro, Geldpolitik & Handel'],
    build: (now = Date.now()) => buildEconMicroSkill(now),
  },
  {
    id: 'starter-accounting',
    title: 'Buchhaltung, Bilanz & BWL-Grundlagen',
    domain: 'general',
    minutes: 'ca. 4–5 Std.',
    badge: 'Bilanz- & Buchungs-Labor',
    desc: 'DACH-Rechtsformen, Bilanzwaage (Aktiva = Passiva), Soll an Haben, GuV, Abschreibungen, Rückstellungen, Break-Even, Marge vs. Aufschlag, MwSt, Cashflow & Kennzahlen.',
    highlights: ['4 Stufen · 12 Lektionen', 'Bilanzwaage & Buchungssatz-Labor', 'GuV, Cashflow & Bilanzanalyse'],
    build: (now = Date.now()) => buildAccountingSkill(now),
  },
  {
    id: 'starter-law-dach',
    title: 'Alltagsrecht & Vertragsrecht (DACH)',
    domain: 'law',
    minutes: 'ca. 4–5 Std.',
    badge: 'Gutachten- & Rechts-Labor',
    desc: 'DACH-Zivilrecht (BGB, OR/ZGB, ABGB), Gutachtenstil (O-D-S-E), Vertragsschluss, Kaufrecht & Online-Widerruf, AGB, Miet- & Arbeitsrecht, DSGVO/DSG & Urheberrecht.',
    highlights: ['4 Stufen · 12 Lektionen', 'Subsumtions-Labor & Gutachtenstil', 'DE, CH & AT praxisnah erklärt'],
    build: (now = Date.now()) => buildLawDachSkill(now),
  },
  {
    id: 'starter-ai-llms',
    title: 'Künstliche Intelligenz & Machine Learning verstehen',
    domain: 'java',
    minutes: 'ca. 4–5 Std.',
    badge: 'KI- & Daten-Labor',
    desc: 'Datenqualität, Regression (MSE & Gradient Descent), Klassifikation, Overfitting, Confusion Matrix, Neuronale Netze, Transformer/Self-Attention, Prompting, RAG & EU AI Act.',
    highlights: ['4 Stufen · 12 Lektionen', 'Interaktives Daten- & ML-Labor', 'Von Regression bis LLM & RAG'],
    build: (now = Date.now()) => buildAiMlSkill(now),
  },
  {
    id: 'starter-electronics',
    title: 'Elektrotechnik & Schaltungen verstehen',
    domain: 'math',
    minutes: 'ca. 3–4 Std.',
    badge: 'Circuit-Labor',
    desc: 'Ladung, Spannung, Strom & Ohmsches Gesetz, Reihen-, Parallel- & Spannungsteiler-Schaltungen, Kondensatoren, LEDs, Transistoren (BJT/MOSFET), Wechselstrom & Sicherheit.',
    highlights: ['4 Stufen · 12 Lektionen', 'Interaktives Schaltkreis-Labor', 'Ohm, LED, MOSFET & Multimeter'],
    build: (now = Date.now()) => buildElectronicsSkill(now),
  },
  {
    id: 'mini-sql',
    title: 'SQL in 15 Minuten',
    domain: 'java',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'SELECT, WHERE, ORDER BY & GROUP BY direkt auf einer echten Mini-Datenbank testen.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Echtes SQLite im Browser'],
    build: (now = Date.now()) => buildSqlMini(now),
  },
  {
    id: 'mini-learning',
    title: 'Lernpsychologie & Merktechnik',
    domain: 'general',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'Active Recall, Vergessenskurve (FSRS), Interleaving und Fokusblöcke kompakt verstanden.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Praxisszenarien & Diagramme'],
    build: (now = Date.now()) => buildLearningMini(now),
  },
  {
    id: 'mini-network',
    title: 'Wie das Internet funktioniert',
    domain: 'java',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Mini-Starter',
    desc: 'DNS-Abfrage, IP & Ports, TCP/TLS und HTTP-Statuscodes in 3 kompakten Schritten.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Grafik-Beschriftung & Debugging'],
    build: (now = Date.now()) => buildNetworkMini(now),
  },
  {
    id: 'mini-history',
    title: 'Weltgeschichte im Überblick',
    domain: 'general',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Zeitleisten-Labor',
    desc: 'Von der attischen Demokratie über Gutenberg & Aufklärung bis 1989 — mit Chronologie-Quiz.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Interaktive Zeitleiste'],
    build: (now = Date.now()) => buildHistoryMini(now),
  },
  {
    id: 'mini-music',
    title: 'Musiktheorie & Gehör in 15 Minuten',
    domain: 'music',
    mini: true,
    minutes: 'ca. 15 Min.',
    badge: 'Noten & Audio',
    desc: 'Violinschlüssel lesen, Intervalle anhören & erkennen, Dur- & Moll-Dreiklänge am Klavier bauen.',
    highlights: ['3 Lektionen · 9 Aufgaben', 'Echte Noten & Gehörtraining'],
    build: (now = Date.now()) => buildMusicMini(now),
  },
];

/**
 * Installs a curated offline starter skill (or reuses an existing copy so clicking twice never duplicates).
 * Pure helper; caller persists `res.skill` via `addSkill(res.skill)` if `!res.reused`.
 */
export function installStarterSkill(
  starterId: string,
  existingSkills: Skill[],
  opts?: { courseId?: string; now?: number },
): { id: string; skill?: Skill; reused: boolean } {
  const existing = existingSkills.find((s) => s.id === starterId);
  if (existing) return { id: existing.id, reused: true };
  const meta = STARTER_SKILLS.find((m) => m.id === starterId);
  if (!meta) throw new Error(`Unbekannter Starter-Skill: ${starterId}`);
  const built = meta.build(opts?.now ?? Date.now());
  const nextIdeas: NextIdea[] | undefined = built.nextIdeas;
  return {
    id: built.id,
    reused: false,
    skill: {
      ...built,
      ...(opts?.courseId ? { courseId: opts.courseId } : {}),
      ...(nextIdeas ? { nextIdeas } : {}),
    },
  };
}

function mergeProgressForSet(oldProgress: { tries: number; hints: number; solved?: boolean }[], newTaskCount: number) {
  return Array.from({ length: newTaskCount }, (_, i) =>
    i < oldProgress.length ? oldProgress[i] : { tries: 0, hints: 0 },
  );
}

function hydrateLessonFromTemplate(l: Lesson, tplLesson: Lesson, versionBump: boolean): { lesson: Lesson; changed: boolean } {
  if (!l.set || !tplLesson.set) return { lesson: l, changed: false };

  const tplSet = tplLesson.set;
  let setChanged = false;
  const nextSet = { ...l.set };

  if (tplSet.targetLang && !nextSet.targetLang) {
    nextSet.targetLang = tplSet.targetLang;
    setChanged = true;
  }
  if ((versionBump || !nextSet.bites?.length) && tplSet.bites?.length && nextSet.bites !== tplSet.bites) {
    nextSet.bites = tplSet.bites;
    setChanged = true;
  }
  if ((versionBump || !nextSet.example) && tplSet.example && nextSet.example !== tplSet.example) {
    nextSet.example = tplSet.example;
    setChanged = true;
  }
  if ((versionBump || !nextSet.style) && tplSet.style && nextSet.style !== tplSet.style) {
    nextSet.style = tplSet.style;
    setChanged = true;
  }
  if ((versionBump || !nextSet.hook) && tplSet.hook && nextSet.hook !== tplSet.hook) {
    nextSet.hook = tplSet.hook;
    setChanged = true;
  }
  if ((versionBump || !nextSet.figures?.length) && tplSet.figures?.length && nextSet.figures !== tplSet.figures) {
    nextSet.figures = tplSet.figures;
    setChanged = true;
  }
  if ((versionBump || !nextSet.program) && tplSet.program && nextSet.program !== tplSet.program) {
    nextSet.program = tplSet.program;
    setChanged = true;
  }
  if ((versionBump || !nextSet.score) && tplSet.score && nextSet.score !== tplSet.score) {
    nextSet.score = tplSet.score;
    setChanged = true;
  }
  if ((versionBump || !nextSet.labs?.length) && tplSet.labs?.length && nextSet.labs !== tplSet.labs) {
    nextSet.labs = tplSet.labs;
    setChanged = true;
  }
  if ((versionBump || !nextSet.vocab?.length) && tplSet.vocab?.length && nextSet.vocab !== tplSet.vocab) {
    nextSet.vocab = tplSet.vocab;
    setChanged = true;
  }
  if ((versionBump || !nextSet.tables?.length) && tplSet.tables?.length && nextSet.tables !== tplSet.tables) {
    nextSet.tables = tplSet.tables;
    setChanged = true;
  }
  if ((versionBump || !nextSet.syntax?.length) && tplSet.syntax?.length && nextSet.syntax !== tplSet.syntax) {
    nextSet.syntax = tplSet.syntax;
    setChanged = true;
  }

  const lessonFinished = !!l.doneAt || mastered(l.set);
  if (!lessonFinished && versionBump && tplSet.tasks?.length) {
    nextSet.tasks = tplSet.tasks;
    nextSet.progress = mergeProgressForSet(l.set.progress, taskList(tplSet).length);
    setChanged = true;
  }

  if (!setChanged) return { lesson: l, changed: false };
  return { lesson: { ...l, set: nextSet }, changed: true };
}

/**
 * Upgrades already-installed starter/mini skills in-place when curated theory, visuals, labs or tasks
 * were upgraded in a newer starterVersion, while keeping completed lessons & user progress intact
 * (including when lessons are relocated across newly expanded CEFR stages).
 * Returns `null` when already up to date (strictly idempotent).
 */
export function hydrateStarterSkillContent(skill: Skill): Skill | null {
  const meta = STARTER_SKILLS.find((m) => m.id === skill.id);
  if (!meta) return null;
  const tpl = meta.build(skill.createdAt);
  const versionBump = (skill.starterVersion ?? 0) < STARTER_VERSION;
  const needsTargetLang = !skill.targetLang && !!tpl.targetLang;
  const doneChallenges = new Set(skill.completedChallenges ?? []);
  let changed = versionBump || needsTargetLang;

  // Index every existing lesson across all stages so relocated lessons (e.g. starter-english A1–C1 expansion)
  // keep 100% of completed progress and never duplicate across stages.
  const existingLessonsById = new Map<string, Lesson>();
  for (const st of skill.stages) {
    for (const l of st.lessons) existingLessonsById.set(l.id, l);
  }
  const tplAllLessonIds = new Set(tpl.stages.flatMap((ts) => ts.lessons.map((tl) => tl.id)));
  const existingStagesById = new Map(skill.stages.map((st) => [st.id, st] as const));

  const stages = tpl.stages.map((tplStage, si) => {
    const st = existingStagesById.get(tplStage.id) ?? (si < skill.stages.length && !tpl.stages.some((ts) => ts.id === skill.stages[si].id) ? skill.stages[si] : undefined);

    if (!st) {
      // Newly introduced stage from the upgraded template (e.g. Stages 4–6):
      // still reuse & hydrate any existing lesson whose ID moved into this stage.
      changed = true;
      const lessons = tplStage.lessons.map((tl) => {
        const existing = existingLessonsById.get(tl.id);
        return existing ? hydrateLessonFromTemplate(existing, tl, versionBump).lesson : tl;
      });
      return { ...tplStage, lessons };
    }

    let stageChanged = false;
    let sheet = st.sheet;
    if ((!sheet || versionBump) && tplStage.sheet && sheet !== tplStage.sheet) {
      sheet = tplStage.sheet;
      stageChanged = true;
    }
    const challengeDone =
      (!!st.challenge && doneChallenges.has(st.challenge.id)) ||
      (!!tplStage.challenge && doneChallenges.has(tplStage.challenge.id));
    let challenge = st.challenge;
    if (
      tplStage.challenge &&
      (!challenge || (versionBump && !challengeDone && JSON.stringify(challenge) !== JSON.stringify(tplStage.challenge)))
    ) {
      challenge = tplStage.challenge;
      stageChanged = true;
    }
    let project = st.project;
    if (!project && tplStage.project) {
      project = tplStage.project;
      stageChanged = true;
    }

    let test = st.test;
    if (tplStage.test && !st.passed) {
      if (!test) {
        test = tplStage.test;
        stageChanged = true;
      } else if (versionBump && taskList(test).length < taskList(tplStage.test).length) {
        const nextCount = taskList(tplStage.test).length;
        test = {
          ...tplStage.test,
          id: test.id,
          createdAt: test.createdAt,
          progress: mergeProgressForSet(test.progress, nextCount),
        };
        stageChanged = true;
      }
    }

    const stLessonIds = new Set(st.lessons.map((l) => l.id));
    const lessons: Lesson[] = tplStage.lessons.map((tl) => {
      const existing = existingLessonsById.get(tl.id);
      if (!existing) {
        stageChanged = true;
        return tl;
      }
      if (!stLessonIds.has(tl.id)) stageChanged = true;
      const res = hydrateLessonFromTemplate(existing, tl, versionBump);
      if (res.changed) stageChanged = true;
      return res.lesson;
    });

    // Preserve any learner-added custom lessons that are not part of the curated template
    for (const l of st.lessons) {
      if (!tplAllLessonIds.has(l.id)) lessons.push(l);
    }

    if (
      !stageChanged &&
      (lessons.length !== st.lessons.length || lessons.some((l, idx) => l.id !== st.lessons[idx]?.id))
    ) {
      stageChanged = true;
    }

    const nextName = versionBump && tplStage.name ? tplStage.name : st.name;
    const nextGoal = versionBump && tplStage.goal ? tplStage.goal : st.goal;
    if (nextName !== st.name || nextGoal !== st.goal) stageChanged = true;

    if (!stageChanged) return st;
    changed = true;
    return {
      ...st,
      name: nextName,
      goal: nextGoal,
      ...(sheet ? { sheet } : {}),
      ...(challenge ? { challenge } : {}),
      ...(project ? { project } : {}),
      ...(test ? { test } : {}),
      lessons,
    };
  });

  // Preserve any custom stages that are not part of the curated template
  const mergedStageIds = new Set(stages.map((st) => st.id));
  for (const st of skill.stages) {
    if (!mergedStageIds.has(st.id)) stages.push(st);
  }

  if (!changed) return null;
  return {
    ...skill,
    starterVersion: STARTER_VERSION,
    ...(needsTargetLang && tpl.targetLang ? { targetLang: tpl.targetLang } : {}),
    ...(tpl.title && versionBump ? { title: tpl.title } : {}),
    ...(tpl.plan ? { plan: tpl.plan } : {}),
    ...(tpl.nextIdeas ? { nextIdeas: tpl.nextIdeas } : {}),
    stages,
  };
}

/**
 * Rebuilds an installed starter skill cleanly from the latest curated template, preserving organization links
 * (linked course/exam, targetDate, dailyGoal, paceOverride, pin). Useful to replay a finished starter from scratch.
 */
export function resetStarterSkillToLatest(skill: Skill, now = Date.now()): Skill | null {
  const meta = STARTER_SKILLS.find((m) => m.id === skill.id);
  if (!meta) return null;
  const fresh = meta.build(now);
  return {
    ...fresh,
    ...(skill.courseId ? { courseId: skill.courseId } : {}),
    ...(skill.examId ? { examId: skill.examId } : {}),
    ...(skill.targetDate ? { targetDate: skill.targetDate } : {}),
    ...(skill.dailyGoal ? { dailyGoal: skill.dailyGoal } : {}),
    ...(skill.paceOverride ? { paceOverride: skill.paceOverride } : {}),
    ...(skill.pinned ? { pinned: true } : {}),
  };
}
