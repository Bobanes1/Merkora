/**
 * Offline-Flaggschiffkurs „Medizin, Anatomie & Gesundheit“ — TEIL 2:
 * Stufen 4–6 · 12 tiefgehende Lektionen (`smed-l13`..`smed-l24`) · 3 Stufentests · 3 Praxisprojekte · 3 Spickzettel.
 * Medizinisch fundiert, klar & empathisch auf Deutsch. Rein edukativ (kein Ersatz für ärztliche Beratung oder Notruf 112).
 * Pure & Node-safe.
 */

import type { Diagram } from '../diagram';
import type { Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

export function buildMedicineStagesB(now = Date.now()): Stage[] {
  /* ============================================================================
     GEMEINSAME DIAGRAMME (auch sicher wiederverwendet in makeLabelTask)
     ============================================================================ */

  const actionPotentialFlow: Diagram = {
    type: 'flow',
    title: 'Phasen eines Aktionspotenzials am Axon',
    steps: [
      'Ruhepotenzial (−70 mV)',
      'Schwellenwert (−55 mV) & Na⁺-Einstrom',
      'Depolarisation bis +30 mV (Overshoot)',
      'Repolarisation durch K⁺-Ausstrom',
      'Hyperpolarisation & Refraktärzeit',
    ],
    highlight: 'Depolarisation bis +30 mV (Overshoot)',
  };

  const nervousSystemHierarchy: Diagram = {
    type: 'hierarchy',
    title: 'Gliederung des menschlichen Nervensystems',
    root: 'Nervensystem gesamt',
    children: [
      { label: 'Zentrales NS (ZNS)', children: ['Gehirn', 'Rückenmark'] },
      { label: 'Somatisches PNS', children: ['Bewusste Motorik & Sensorik'] },
      { label: 'Vegetatives PNS', children: ['Sympathikus', 'Parasympathikus', 'Enterisches NS'] },
    ],
    highlight: 'Vegetatives PNS',
  };

  const hptAxisFlow: Diagram = {
    type: 'flow',
    title: 'Schilddrüsen-Regelkreis (HPT-Achse)',
    steps: [
      'Hypothalamus schüttet TRH aus',
      'Hypophyse schüttet TSH aus',
      'Schilddrüse bildet T₃ und T₄',
      'Stoffwechsel steigt in Zielzellen',
      'Negative Rückkopplung bremst TRH/TSH',
    ],
    highlight: 'Negative Rückkopplung bremst TRH/TSH',
  };

  const innateDefenseLayers: Diagram = {
    type: 'layers',
    title: 'Verteidigungslinien der angeborenen Abwehr',
    layers: [
      { label: '1. Äußere Barrieren', note: 'Haut, Säureschutzmantel, Schleimhäute, Magensäure' },
      { label: '2. Phagozyten (Fresszellen)', note: 'Makrophagen & neutrophile Granulozyten' },
      { label: '3. Humorale Sofortabwehr', note: 'Komplementsystem & Entzündungsmediatoren' },
      { label: '4. NK-Zellen & Fieber', note: 'Beseitigen virusinfizierte Zellen & bremsen Erreger' },
    ],
  };

  const ladmeFlow: Diagram = {
    type: 'flow',
    title: 'LADME: Weg eines Wirkstoffs durch den Körper',
    steps: [
      'Liberation (Freisetzung aus Tablette)',
      'Absorption (Aufnahme ins Blut)',
      'Distribution (Verteilung ins Gewebe)',
      'Metabolismus (Umbau v. a. in Leber)',
      'Exkretion (Ausscheidung über Niere/Galle)',
    ],
    highlight: 'Metabolismus (Umbau v. a. in Leber)',
  };

  const abcdeFlow: Diagram = {
    type: 'flow',
    title: 'Das ABCDE-Schema in der Notfallmedizin',
    steps: [
      'A – Airway (Atemwege frei?)',
      'B – Breathing (Atmung normal?)',
      'C – Circulation (Kreislauf & Blutung?)',
      'D – Disability (Bewusstsein & Neurologie)',
      'E – Exposure (Wärmeerhalt & Umfeld)',
    ],
    highlight: 'A – Airway (Atemwege frei?)',
  };

  /* ============================================================================
     STUFE 4: NERVENSYSTEM, GEHIRN & HORMONE (smed-st4 · smed-l13..16)
     ============================================================================ */

  const s4: Stage = {
    id: 'smed-st4',
    name: 'Stufe 4: Nervensystem, Gehirn & Hormone',
    goal: 'Elektrische und chemische Signalübertragung an Neuronen und Synapsen verstehen, Hirnareale sowie Sympathikus und Parasympathikus sicher zuordnen und endokrine Regelkreise mit negativer Rückkopplung klinisch deuten.',
    sheet: `# Medizin Stufe 4 – Spickzettel: Nervensystem, Gehirn & Hormone

- **Neuron & Aktionspotenzial (AP):**
  - **Ruhepotenzial:** ca. $-70\\,\\text{mV}$ (innen negativ). Aufrechterhalten durch $K^+$-Leckkanäle und die **$\\text{Na}^+/\\text{K}^+$-ATPase** (pumpt $3\\,\\text{Na}^+$ raus, $2\\,\\text{K}^+$ rein).
  - **Depolarisation:** Ab dem **Schwellenwert** ($\\approx -55\\,\\text{mV}$) öffnen spannungsgesteuerte $\\text{Na}^+$-Kanäle → schlagartiger $\\text{Na}^+$-Einstrom bis ca. $+30\\,\\text{mV}$ (**Alles-oder-Nichts-Prinzip**). Reizstärke wird über die **Frequenz** der APs codiert, nicht über ihre Höhe!
  - **Repolarisation & Refraktärzeit:** $\\text{Na}^+$-Kanäle inaktivieren, $\\text{K}^+$-Kanäle öffnen → $\\text{K}^+$-Ausstrom führt kurz zur **Hyperpolarisation** ($\\approx -80\\,\\text{mV}$). Die **Refraktärzeit** verhindert ein Zurücklaufen des Impulses.
  - **Saltatorische Erregungsleitung:** Durch **Myelinscheiden** (Oligodendrozyten im ZNS, Schwann-Zellen im PNS) springt das AP von **Ranvier-Schnürring** zu Schnürring → bis zu $120\\,\\text{m/s}$ und sehr energiesparend.
- **Chemische Synapse & Neurotransmitter:**
  - Ablauf: AP erreicht Endknöpfchen → $\\text{Ca}^{2+}$-Kanäle öffnen → **Vesikel** verschmelzen (Exozytose) → Transmitter diffundiert durch den **synaptischen Spalt** → bindet an postsynaptische **Rezeptoren** (EPSP erregend / IPSP hemmend) → Signalbeendigung durch Wiederaufnahme (Reuptake) oder enzymatischen Abbau.
  - **Wichtige Botenstoffe:** **Glutamat** (wichtigster erregender Transmitter im ZNS), **GABA** (wichtigster hemmender Transmitter im ZNS), **Acetylcholin** (neuromuskuläre Endplatte, Parasympathikus, Aufmerksamkeit), **Dopamin** (Belohnung, Motivation, Feinmotorik), **Serotonin** (Stimmung, Schlaf-Wach-Rhythmus, Darmmotilität).
- **Gehirn, Rückenmark & Vegetatives Nervensystem:**
  - **Großhirnlappen:** **Stirnlappen (Frontal)** = Planung, Entscheidungen, Motorik; **Scheitellappen (Parietal)** = Tastsinn, Schmerz, Raumgefühl; **Hinterhauptslappen (Okzipital)** = Sehen; **Schläfenlappen (Temporal)** = Hören, Sprachverstehen, Gedächtnis (Hippocampus).
  - **Kleinhirn:** Gleichgewicht, Feinmotorik & Koordination. **Hirnstamm:** Lebenswichtige Basisfunktionen (Atmung, Herzfrequenz, Blutdruck, Schluckreflex).
  - **Sympathikus („Fight-or-Flight“):** Puls↑, Blutdruck↑, Bronchien weit, Pupillen weit, Energiebereitstellung↑, Verdauung↓.
  - **Parasympathikus („Rest-and-Digest“):** Puls↓, Verdauung↑, Speichelfluss↑, Pupillen eng, Regeneration.
- **Endokrines System & negative Rückkopplung:**
  - **HPT-Achse (Schilddrüse):** Hypothalamus ($\\text{TRH}$) → Hypophyse ($\\text{TSH}$) → Schilddrüse ($\\text{T}_3/\\text{T}_4$). Hohes $\\text{T}_3/\\text{T}_4$ **hemmt** TRH und TSH (**negative Rückkopplung**).
  - **HPA-Achse (Stress):** Hypothalamus ($\\text{CRH}$) → Hypophyse ($\\text{ACTH}$) → Nebennierenrinde (**Cortisol**, anhaltende Stressanpassung). Parallel schüttet das Nebennierenmark blitzschnell **Adrenalin/Noradrenalin** aus.`,
    lessons: [
      /* ---------- Lektion 13 ---------- */
      {
        id: 'smed-l13',
        title: 'Neuron & Aktionspotenzial',
        goal: 'Ruhepotenzial (−70 mV), Na⁺/K⁺-Kanäle, Depolarisation nach dem Alles-oder-Nichts-Prinzip und saltatorische Erregungsleitung sicher erklären.',
        set: makeSet('smed-l13-set', now, {
          kind: 'general',
          topic: 'Neuron & Aktionspotenzial',
          intro: 'Jeder Gedanke, jeder Herzschlag-Impuls und jeder Griff zur Kaffeetasse beginnt als winziger elektrischer Impuls an einer Nervenzelle — dem Aktionspotenzial.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Spurensuche im Leitungsnetz des Körpers',
            role: 'Neurophysiologie-Assistent:in',
            setting: 'Ein heißer Topfgriff berührt deine Fingerkuppe: In weniger als 50 Millisekunden muss das Warnsignal über einen Meter Nervenfaser bis ins Rückenmark rasen.',
            goal: 'Entschlüssle, wie Ionenströme das Aktionspotenzial erzeugen und wie Myelinscheiden Nervenbahnen auf Autobahngeschwindigkeit beschleunigen.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Stärkerer Schmerz = höherer Stromstoß?',
            text: 'Wenn du deine Hand sanft auf eine warme Tasse legst oder aus Versehen auf eine glühende Herdplatte fasst, fühlt sich der zweite Reiz dramatisch stärker an. Wie meldet ein einzelnes Axon diesen Unterschied ans Gehirn?',
            analogy: 'Denk an eine Morse-Taste: Das Klicksignal ist immer gleich laut — Dringlichkeit entsteht durch schnelles Hintereinander-Ticken.',
            check: {
              type: 'choice',
              q: 'Wie codiert eine Nervenzelle die Stärke eines Reizes?',
              options: [
                'Sie erzeugt ein doppelt so hohes Aktionspotenzial (+60 mV statt +30 mV)',
                'Jedes Aktionspotenzial ist gleich hoch — stärkere Reize erhöhen die Feuerfrequenz (mehr APs pro Sekunde)',
                'Sie schickt den Impuls einfach langsamer los',
              ],
              correct: 1,
              why: 'Genau! Nach dem Alles-oder-Nichts-Prinzip hat jedes Aktionspotenzial dieselbe Amplitude (+30 mV). Stärkere Reize werden als höhere **Frequenz** (Frequenzcodierung) gemeldet.',
            },
          },
          glossary: [
            { term: 'Ruhepotenzial', def: 'Elektrische Spannung über der Membran eines ruhenden Neurons (ca. −70 mV, Zellinneres negativ gegenüber dem Außenraum).', example: 'Wie eine vorgespannte Batterie, die sofort feuern kann.' },
            { term: 'Depolarisation', def: 'Rascher Spannungsanstieg ins Positive (bis ca. +30 mV) durch schlagartigen Einstrom von Natrium-Ionen (Na⁺).' },
            { term: 'Refraktärzeit', def: 'Kurze Erholungsphase direkt nach einem Aktionspotenzial, in der die Na⁺-Kanäle inaktiviert sind und kein neues AP ausgelöst werden kann.' },
            { term: 'Myelinscheide', def: 'Fettreiche Isolierschicht um Axone (gebildet von Oligodendrozyten im ZNS bzw. Schwann-Zellen im PNS) für schnelle, sparsame Leitung.' },
            { term: 'Saltatorische Leitung', def: '„Sprunghafte“ Weiterleitung des Aktionspotenzials von einem Ranvier-Schnürring zum nächsten mit bis zu 120 m/s.' },
          ],
          bites: [
            {
              title: 'Das Ruhepotenzial (−70 mV): Eine geladene Bio-Batterie',
              text: 'Ein **Neuron** empfängt Signale über seine verzweigten **Dendriten**, verrechnet sie am **Zellkörper (Soma)** und leitet elektrische Impulse über das lange **Axon** weiter. Im Ruhezustand herrscht an der Zellmembran eine elektrische Spannung von etwa **$-70\\,\\text{mV}$** (innen negativ gegenüber außen). Verantwortlich dafür sind ungleich verteilte Ionen: Innen gibt es viel **Kalium ($\\text{K}^+$)** und negativ geladene Proteine, außen viel **Natrium ($\\text{Na}^+$)**. Weil die Membran in Ruhe vor allem für $\\text{K}^+$ leicht durchlässig ist, diffundiert $\\text{K}^+$ nach außen und hinterlässt innen einen negativen Überschuss. Die energieabhängige **$\\text{Na}^+/\\text{K}^+$-ATPase** hält dieses Gleichgewicht dauerhaft aufrecht, indem sie unter ATP-Verbrauch ständig **$3\\,\\text{Na}^+$ hinaus** und **$2\\,\\text{K}^+$ hinein** pumpt.',
              analogy: 'Wie ein Stausee hinter einer Staumauer: Solange die Schleusen zu sind, ruht das Wasser — doch die gespeicherte Spannung reicht für sofortige Energie.',
              takeaway: 'Im Ruhezustand liegt das Membranpotenzial bei ca. $-70\\,\\text{mV}$ (innen negativ); die $\\text{Na}^+/\\text{K}^+$-Pumpe hält die Ionengradienten stabil.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Ionenverhältnis transportiert die $\\text{Na}^+/\\text{K}^+$-ATPase pro Pumpzyklus aktiv gegen das Konzentrationsgefälle?',
                options: [
                  '3 Na⁺ aus der Zelle heraus und 2 K⁺ in die Zelle hinein',
                  '3 K⁺ aus der Zelle heraus und 2 Na⁺ in die Zelle hinein',
                  '1 Na⁺ und 1 K⁺ immer gleichzeitig nach innen',
                ],
                correct: 0,
                why: 'Exakt: 3 Na⁺ raus, 2 K⁺ rein — das hält außen Natrium hoch, innen Kalium hoch und trägt sogar direkt zur negativen Innenladung bei.',
              },
            },
            {
              title: 'Depolarisation, Repolarisation & Alles-oder-Nichts-Prinzip',
              text: 'Trifft ein erregender Reiz am **Axonhügel** ein und hebt die Spannung von $-70\\,\\text{mV}$ über den **Schwellenwert von ca. $-55\\,\\text{mV}$**, öffnen sich schlagartig spannungsgesteuerte **$\\text{Na}^+$-Kanäle**. Natrium strömt massenhaft in die Zelle → die Membran **depolarisiert** blitzschnell bis ca. **$+30\\,\\text{mV}$**. Bleibt der Reiz unter $-55\\,\\text{mV}$, passiert gar nichts; erreicht er die Schwelle, läuft das volle Signal ab (**Alles-oder-Nichts-Prinzip**). Nach etwa einer Millisekunde inaktivieren die $\\text{Na}^+$-Kanäle automatisch, während zeitverzögert spannungsgesteuerte **$\\text{K}^+$-Kanäle** öffnen. Kalium strömt hinaus und stellt die negative Spannung wieder her (**Repolarisation**), schießt kurz darunter (**Hyperpolarisation** auf ca. $-80\\,\\text{mV}$) und kehrt zum Ruhepotenzial zurück. Während der kurzen **Refraktärzeit** kann der Bereich nicht erneut erregt werden — dadurch wandert jedes Aktionspotenzial strikt in **eine Richtung**.',
              analogy: 'Wie eine Reihe Dominosteine: Entweder du tippst den ersten Stein stark genug an (Schwellenwert) und die ganze Reihe fällt komplett — oder er bleibt stehen. Und ein gefallener Stein kann erst nach dem Wiederaufstellen (Refraktärzeit) erneut fallen.',
              contrast: {
                myth: '„Ein extrem starker Schmerzreiz erzeugt ein besonders hohes Aktionspotenzial mit +100 mV.“',
                reality: 'Die Höhe jedes Aktionspotenzials bleibt konstant (ca. $+30\\,\\text{mV}$). Das Nervensystem codiert die Reizstärke über die **Frequenz** (Anzahl der APs pro Sekunde) und die Anzahl aktiver Nervenfasern.',
                why: 'Genau diese digitale Robustheit verhindert, dass Signale auf einem 1 Meter langen Nervenweg ins Bein abgeschwächt ankommen.',
              },
              takeaway: 'Schwellenwert ($-55\\,\\text{mV}$) → $\\text{Na}^+$-Einstrom (Depolarisation bis $+30\\,\\text{mV}$) → $\\text{K}^+$-Ausstrom (Repolarisation) → Refraktärzeit sichert Einbahnstraße.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Während der absoluten Refraktärzeit sind die spannungsgesteuerten Natriumkanäle inaktiviert, sodass das Aktionspotenzial nicht rückwärts laufen kann.',
                answer: true,
                why: 'Richtig! Genau diese vorübergehende Unempfindlichkeit sorgt dafür, dass der Impuls gerichtet Richtung Synapsenendknöpfchen läuft.',
              },
            },
            {
              title: 'Myelinscheide & saltatorische Erregungsleitung',
              text: 'Ein unmyelinisiertes Axon muss das Aktionspotenzial Millimeter für Millimeter neu aufbauen (**kontinuierliche Leitung**, langsam mit ca. $0{,}5\\text{–}2\\,\\text{m/s}$). Viele menschliche Nervenfasern sind jedoch wie ein Stromkabel von einer fettreichen **Myelinscheide** umhüllt — im zentralen Nervensystem gebildet von **Oligodendrozyten**, im peripheren Nervensystem von **Schwann-Zellen**. Nur an winzigen, nicht isolierten Lücken — den **Ranvier-Schnürringen** — sitzen dicht gedrängte $\\text{Na}^+$-Kanäle. Das elektrische Signal „springt“ passiv und extrem schnell von Schnürring zu Schnürring (**saltatorische Erregungsleitung**, bis zu **$120\\,\\text{m/s}$**!) und spart enorm viel ATP, weil die Ionenpumpe nur an den Schnürringen arbeiten muss.',
              analogy: 'Statt durch tiefen Schnee Schritt für Schritt zu stapfen (kontinuierlich), springst du von trockenem Trittstein zu Trittstein (saltatorisch) — schneller und viel kraftsparender.',
              pitfall: 'Klinischer Bezug: Bei der Autoimmunerkrankung **Multipler Sklerose (MS)** greift das Immunsystem die Myelinscheiden im ZNS an (Demyelinisierung). Dadurch verlangsamen oder blockieren Nervenimpulse — es kommt zu Sehstörungen, Kribbeln oder Muskelschwäche.',
              takeaway: 'Myelin + Ranvier-Schnürringe ermöglichen die blitzschnelle, energiesparende saltatorische Erregungsleitung (bis $120\\,\\text{m/s}$).',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Warum verbraucht eine myelinisierte Nervenfaser deutlich weniger Energie (ATP) als eine gleich lange unmyelinisierte Faser?',
                options: [
                  'Weil das Myelin selbst elektrische Energie erzeugt',
                  'Weil Ionen nur an den Ranvier-Schnürringen ein- und ausströmen und die Na⁺/K⁺-Pumpe viel weniger Ionen zurückpumpen muss',
                  'Weil myelinisierte Fasern überhaupt kein Ruhepotenzial besitzen',
                ],
                correct: 1,
                why: 'Genau! Unter der Isolierschicht fließen kaum Ionen über die Membran, sodass nur an den Schnürringen aktiv nachgepumpt werden muss.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Spannungswerte an der Nervenzellmembran — von der Hyperpolarisation bis zum Peak des Aktionspotenzials.',
              diagram: {
                type: 'numberline',
                title: 'Membranpotenzial am Axon (mV)',
                min: -90,
                max: 40,
                unit: 'mV',
                marks: [
                  { value: -80, label: 'Hyperpolarisation' },
                  { value: -70, label: 'Ruhepotenzial' },
                  { value: -55, label: 'Schwellenwert' },
                  { value: 30, label: 'AP-Peak (+30 mV)' },
                ],
                ranges: [
                  { from: -90, to: -55, label: 'Unterschwellig' },
                  { from: -55, to: 40, label: 'AP ausgelöst' },
                ],
              },
            },
            {
              caption: 'Der exakte Ablauf eines Aktionspotenzials: Vom Ruhepotenzial über den Schwellenwert zur Repolarisation.',
              diagram: actionPotentialFlow,
            },
            {
              caption: 'Warum Evolution auf Myelin setzt: Kontinuierliche und saltatorische Erregungsleitung im direkten Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Kontinuierliche vs. saltatorische Leitung',
                columns: [
                  {
                    title: 'Kontinuierlich (unmyelinisiert)',
                    items: [
                      'Keine Myelinscheide vorhanden',
                      'AP entsteht an jedem Membranabschnitt neu',
                      'Geschwindigkeit: ca. 0,5–2 m/s',
                      'Hoher ATP-Verbrauch entlang des ganzen Axons',
                    ],
                  },
                  {
                    title: 'Saltatorisch (myelinisiert)',
                    items: [
                      'Isolierende Myelinscheide + Ranvier-Schnürringe',
                      'AP „springt“ von Schnürring zu Schnürring',
                      'Geschwindigkeit: bis ca. 120 m/s',
                      'Sehr sparsam: Pumpenarbeit nur an Schnürringen',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'An einem Axonhügel treffen nacheinander zwei Reize ein: Reiz A hebt das Membranpotenzial von $-70\\,\\text{mV}$ auf $-60\\,\\text{mV}$. Reiz B hebt es auf $-48\\,\\text{mV}$. Was passiert jeweils — und warum?',
            steps: [
              'Schwellenwert prüfen: Spannungsgesteuerte $\\text{Na}^+$-Kanäle öffnen lawinenartig erst ab ca. $-55\\,\\text{mV}$.',
              'Reiz A ($-60\\,\\text{mV}$) bewerten: Bleibt unterhalb von $-55\\,\\text{mV}$ (unterschwellig). Die kleine lokale Depolarisation verebbt sofort — es entsteht **kein** Aktionspotenzial.',
              'Reiz B ($-48\\,\\text{mV}$) bewerten: Überschreitet den Schwellenwert von $-55\\,\\text{mV}$. Die $\\text{Na}^+$-Kanäle öffnen schlagartig → volles Aktionspotenzial bis $+30\\,\\text{mV}$ (Alles-oder-Nichts-Prinzip).',
              'Signalende einordnen: Nach etwa $1\\,\\text{ms}$ inaktivieren die $\\text{Na}^+$-Kanäle, $\\text{K}^+$ strömt aus → Repolarisation, kurze Hyperpolarisation ($-80\\,\\text{mV}$) und Rückkehr zum Ruhepotenzial.',
            ],
            answer: 'Reiz A löst kein Aktionspotenzial aus; Reiz B löst ein vollständiges Aktionspotenzial bis ca. $+30\\,\\text{mV}$ aus.',
            checkpoint: {
              afterStep: 1,
              question: 'Was würde passieren, wenn ein noch stärkerer Reiz C das Potenzial auf $-35\\,\\text{mV}$ anhebt?',
              options: [
                'Es entsteht ein Aktionspotenzial mit derselben Höhe (+30 mV); hält der Reiz an, feuert das Neuron häufiger (höhere Frequenz)',
                'Es entsteht ein doppelt so hohes Aktionspotenzial (+60 mV)',
              ],
              correct: 0,
              explain: 'Genau! Alles-oder-Nichts bedeutet konstante Amplitude — mehr Intensität = mehr Impulse pro Sekunde.',
            },
            whatIf: {
              question: 'Was passiert, wenn das Kugelfischgift Tetrodotoxin (TTX) spannungsgesteuerte $\\text{Na}^+$-Kanäle blockiert?',
              answer: 'Selbst überschwellige Reize können keine Depolarisation mehr auslösen — Nervenimpulse brechen ab, was zu lebensbedrohlichen Lähmungen (inkl. Atemmuskulatur) führt.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die Abläufe eines Aktionspotenzials in die physiologisch richtige Reihenfolge.',
              items: [
                'Ruhepotenzial liegt bei ca. −70 mV (innen negativ)',
                'Ein Reiz überschreitet den Schwellenwert (−55 mV)',
                'Spannungsgesteuerte Na⁺-Kanäle öffnen → rasche Depolarisation bis +30 mV',
                'Na⁺-Kanäle inaktivieren; K⁺-Kanäle öffnen → Repolarisation',
                'Kurze Hyperpolarisation (−80 mV) und Rückkehr zum Ruhepotenzial',
              ],
              hints: ['Erst Ruhe, dann Schwelle, dann Na⁺ rein (+30 mV), dann K⁺ raus, zuletzt kurze Hyperpolarisation.'],
              explain: 'Das exakte Zusammenspiel von schnellen Na⁺- und zeitverzögerten K⁺-Kanälen formt jedes Aktionspotenzial.',
            },
            {
              type: 'estimate',
              afterBite: 0,
              prompt: 'Bei welchem Wert liegt das typische Ruhepotenzial einer menschlichen Nervenzelle (in mV)?',
              min: -100,
              max: 40,
              step: 5,
              unit: 'mV',
              answer: -70,
              tolerance: 5,
              hints: ['Das Zellinnere ist im Ruhezustand deutlich negativ geladen — knapp unterhalb des Schwellenwerts von −55 mV.'],
              explain: 'Das Ruhepotenzial beträgt rund −70 mV (je nach Zelltyp etwa −65 bis −75 mV).',
            },
            makeLabelTask(
              'Beschrifte die Phasen des Aktionspotenzials in der Ablaufgrafik.',
              actionPotentialFlow,
              [0, 1, 2, 3, 4],
              ['Beginne bei −70 mV, über −55 mV und +30 mV zurück über den K⁺-Ausstrom in die Refraktärzeit.'],
              'Jede Phase hängt an klar definierten Kanalzuständen (Na⁺-Öffnung, Na⁺-Inaktivierung, K⁺-Öffnung).',
            ),
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den fachlichen Fehler in dieser Erklärung zur Erregungsleitung.',
              context: 'Ein Medizinstudierender fasst die Weiterleitung von Schmerz- und Bewegungsreizen für eine Lerngruppe zusammen:',
              steps: [
                'Das Ruhepotenzial von ca. −70 mV wird durch K⁺-Leckkanäle und die Na⁺/K⁺-ATPase aufrechterhalten.',
                'Wird der Schwellenwert von −55 mV erreicht, öffnen sich spannungsgesteuerte Na⁺-Kanäle.',
                'Je stärker der Schmerzreiz ist, desto höher steigt die Spannung des einzelnen Aktionspotenzials — bei starkem Schmerz bis +90 mV.',
                'Durch Myelinscheiden und Ranvier-Schnürringe springt der Impuls saltatorisch mit bis zu 120 m/s.',
              ],
              errorIndex: 2,
              fixes: [
                'Die Amplitude bleibt nach dem Alles-oder-Nichts-Prinzip immer bei ca. +30 mV; Reizstärke wird über die Aktionspotenzial-Frequenz codiert.',
                'Das Ruhepotenzial liegt eigentlich bei +70 mV statt −70 mV.',
                'Die saltatorische Leitung ist langsamer als die kontinuierliche Leitung.',
              ],
              correctFix: 0,
              hints: ['Denk an das Alles-oder-Nichts-Prinzip: Ändert sich die Höhe oder die Häufigkeit der Impulse?'],
              explain: 'Aktionspotenziale sind standardisierte Pulse gleicher Höhe — erst ihre Taktfrequenz (und Faserzahl) zeigt dem Gehirn die Reizstärke an.',
            },
            {
              type: 'multi',
              prompt: 'Boss-Check Neurophysiologie: Welche Aussagen zu Neuronen, Ionenkanälen und Myelin treffen zu? (Wähle alle richtigen)',
              options: [
                'Die Refraktärzeit stellt sicher, dass ein Aktionspotenzial nur in eine Richtung entlang des Axons wandert.',
                'Bei Verlust der Myelinscheide (z. B. Multiple Sklerose) verlangsamt oder blockiert die Erregungsleitung.',
                'Die Na⁺/K⁺-ATPase arbeitet passiv und benötigt kein ATP.',
                'Im peripheren Nervensystem bilden Schwann-Zellen die Myelinscheide, im ZNS übernehmen das Oligodendrozyten.',
              ],
              correct: [0, 1, 3],
              hints: ['Achte bei Aussage 3 auf den Namen des Enzyms: Na⁺/K⁺-ATPase!'],
              explain: 'Die Na⁺/K⁺-ATPase ist eine aktive Pumpe mit hohem ATP-Verbrauch — rund 20 % des gesamten Ruhe-Energiebedarfs des Körpers entfallen aufs Gehirn!',
            },
          ],
        }),
      },

      /* ---------- Lektion 14 ---------- */
      {
        id: 'smed-l14',
        title: 'Synapsen & Neurotransmitter',
        goal: 'Die Signalübertragung an der chemischen Synapse Schritt für Schritt nachvollziehen und die Hauptrollen von Acetylcholin, Dopamin, Serotonin, GABA und Glutamat unterscheiden.',
        set: makeSet('smed-l14-set', now, {
          kind: 'general',
          topic: 'Synapsen & Neurotransmitter',
          intro: 'Zwischen zwei Nervenzellen liegt ein winziger Spalt — genau dort wird Elektrizität in Chemie übersetzt. Hier wirken fast alle Neurotransmitter, Schmerzmittel und Psychopharmaka.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Werkstatt Synaptischer Spalt',
            role: 'Neuropharmakologie-Lernende:r',
            setting: 'Ein elektrischer Impuls erreicht das Axonende, doch das Zielneuron berührt es nicht direkt. Nur per präziser Botenstoff-Übergabe gelingt die Nachricht.',
            goal: 'Steuere die Schritte an der chemischen Synapse und ordne die fünf wichtigsten Neurotransmitter ihren Wirkungen sicher zu.',
          },
          glossary: [
            { term: 'Chemische Synapse', def: 'Kontaktstelle zwischen Neuronen (oder Neuron & Muskel), an der ein elektrisches Signal über Neurotransmitter chemisch übertragen wird.' },
            { term: 'Synaptischer Spalt', def: 'Nur ca. 20–40 nm breiter Spalt zwischen präsynaptischer und postsynaptischer Membran.' },
            { term: 'EPSP / IPSP', def: 'Erregendes (depolarisierendes) bzw. hemmendes (hyperpolarisierendes) postsynaptisches Potenzial.' },
            { term: 'Reuptake (Wiederaufnahme)', def: 'Aktiver Rücktransport von Neurotransmittern aus dem synaptischen Spalt in die Präsynapse, um das Signal sauber zu beenden.' },
            { term: 'Acetylcholinesterase', def: 'Enzym im synaptischen Spalt, das Acetylcholin in Millisekunden spaltet und so eine Dauerverkrampfung der Muskeln verhindert.' },
          ],
          bites: [
            {
              title: 'Von Elektrizität zu Chemie: Die chemische Synapse',
              text: 'Erreicht ein **Aktionspotenzial** das präsynaptische Endknöpfchen, öffnen sich spannungsgesteuerte **Calciumkanäle ($\\text{Ca}^{2+}$)**. Der $\\text{Ca}^{2+}$-Einstrom ist der Startschuss: Kleine, mit Botenstoffen gefüllte Bläschen (**Vesikel**) wandern zur Membran, verschmelzen mit ihr (**Exozytose**) und schütten **Neurotransmitter** in den winzigen **synaptischen Spalt** (ca. $20\\text{–}40\\,\\text{nm}$) aus. Die Moleküle diffundieren zur Gegenseite und binden nach dem Schlüssel-Schloss-Prinzip an spezifische **Rezeptoren** der postsynaptischen Zelle. Dadurch öffnen sich dort Ionenkanäle und erzeugen wieder ein elektrisches Signal.',
              analogy: 'Wie eine Fähre über einen schmalen Fluss: Der Zug (elektrisches AP) hält am Ufer, Passagiere (Transmitter in Vesikeln) setzen über den Spalt über und lösen am anderen Ufer den nächsten Zug aus.',
              takeaway: 'AP → $\\text{Ca}^{2+}$-Einstrom → Vesikel-Exozytose → Diffusion durch den synaptischen Spalt → Rezeptorbindung.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Ion strömt beim Eintreffen eines Aktionspotenzials ins präsynaptische Endknöpfchen ein und löst die Vesikel-Verschmelzung aus?',
                options: ['Calcium (Ca²⁺)', 'Eisen (Fe²⁺)', 'Chlorid (Cl⁻)'],
                correct: 0,
                why: 'Genau! Ohne $\\text{Ca}^{2+}$-Einstrom verschmelzen die synaptischen Vesikel nicht mit der Membran.',
              },
            },
            {
              title: 'Die 5 großen Neurotransmitter im Überblick',
              text: 'Nicht der Botenstoff allein, sondern das Zusammenspiel aus **Transmitter und Rezeptor** bestimmt die Wirkung. Fünf klassische Neurotransmitter begegnen dir in der gesamten Medizin:\n- **Glutamat:** wichtigster **erregender** Neurotransmitter im Gehirn; unverzichtbar für Lernen und synaptische Plastizität.\n- **GABA ($\gamma$-Aminobuttersäure):** wichtigster **hemmender** Neurotransmitter im ZNS; dämpft Übererregung (Angriffspunkt von Beruhigungs- und Schlafmitteln).\n- **Acetylcholin (ACh):** steuert jede bewusste **Skelettmuskel-Kontraktion** (neuromuskuläre Endplatte), den Parasympathikus sowie Aufmerksamkeit und Gedächtnis.\n- **Dopamin:** zentral für **Motivation, Belohnungslernen und flüssige Feinmotorik** (Mangel in der Substantia nigra → Morbus Parkinson).\n- **Serotonin:** moduliert **Stimmung, Schlaf-Wach-Rhythmus, Schmerzwahrnehmung** und (zu über 90 % im Körper!) die **Darmbewegung**.',
              analogy: 'Glutamat ist das Gaspedal des Gehirns, GABA die Bremse, Acetylcholin das Lenkrad zu den Muskeln, Dopamin der Antriebs-Turbo und Serotonin der Stimmungs- und Rhythmus-Regler.',
              takeaway: 'Glutamat erregt, GABA hemmt, Acetylcholin bewegt Muskeln, Dopamin steuert Antrieb & Motorik, Serotonin balanciert Stimmung, Schlaf & Darm.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Welcher Neurotransmitter übernimmt im menschlichen Gehirn die wichtigste hemmende (bremsende) Rolle?',
                options: ['Glutamat', 'GABA', 'Acetylcholin'],
                correct: 1,
                why: 'Richtig! GABA öffnet häufig $\\text{Cl}^-$-Kanäle, macht die Zielzelle negativer (IPSP) und schützt das Gehirn vor Übererregung (z. B. Krampfanfällen).',
              },
            },
            {
              title: 'EPSP, IPSP & warum das Signal wieder enden muss',
              text: 'Jedes Neuron empfängt gleichzeitig Hunderte erregende (**EPSP**: $\\text{Na}^+$-Einstrom → näher am Schwellenwert) und hemmende (**IPSP**: z. B. $\\text{Cl}^-$-Einstrom oder $\\text{K}^+$-Ausstrom → weiter weg vom Schwellenwert) Signale. Am Axonhügel werden alle addiert (**Summation**): Überwiegt die Erregung und erreicht $-55\\,\\text{mV}$, feuert die Zelle. Genauso wichtig wie das Auslösen ist das **Abschalten** des Signals im Spalt — sonst bliebe der Rezeptor dauererregt! Das geschieht über zwei Hauptwege: **Wiederaufnahme (Reuptake)** über Transporter zurück in die Präsynapse (z. B. bei Serotonin und Dopamin) oder **enzymatischen Abbau** direkt im Spalt (z. B. spaltet **Acetylcholinesterase** Acetylcholin blitzschnell).',
              pitfall: 'Viele Medikamente und Gifte greifen genau an dieser Signalbeendigung an: **SSRIs** (Antidepressiva) hemmen die Serotonin-Wiederaufnahme, sodass Serotonin länger am Rezeptor wirkt; **Botulinumtoxin (Botox)** blockiert die Acetylcholin-Ausschüttung am Muskel.',
              takeaway: 'Neurone verrechnen EPSPs und IPSPs; Reuptake und Enzyme schalten das Signal präzise wieder ab.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Ein hemmendes postsynaptisches Potenzial (IPSP) entfernt das Membranpotenzial vom Schwellenwert und macht ein Aktionspotenzial unwahrscheinlicher.',
                answer: true,
                why: 'Stimmt! Durch Hyperpolarisation (z. B. Einstrom negativ geladener $\\text{Cl}^-$-Ionen) braucht es deutlich stärkere erregende Reize, um $-55\\,\\text{mV}$ zu erreichen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktive Übersicht der chemischen Synapse: Elektrisches Signal, Vesikel, synaptischer Spalt und postsynaptische Rezeptoren.',
              diagram: {
                type: 'preset',
                preset: 'synapse',
                title: 'Aufbau einer chemischen Synapse',
              },
            },
            {
              caption: 'Die fünf wichtigsten Neurotransmitter, ihre Grundwirkung und typische klinische Zusammenhänge.',
              diagram: {
                type: 'table',
                title: 'Zentrale Neurotransmitter im Überblick',
                headers: ['Transmitter', 'Hauptwirkung', 'Klinisches Beispiel'],
                rows: [
                  ['Glutamat', 'Erregend (ZNS)', 'Lernen & Gedächtnis'],
                  ['GABA', 'Hemmend (ZNS)', 'Schutz vor Krampfanfällen'],
                  ['Acetylcholin', 'Muskel & Parasympathikus', 'Myasthenia gravis / Alzheimer'],
                  ['Dopamin', 'Antrieb & Feinmotorik', 'Morbus Parkinson (Mangel)'],
                  ['Serotonin', 'Stimmung, Schlaf, Darm', 'Ziel von SSRI-Medikamenten'],
                ],
              },
            },
            {
              caption: 'Wie Zielneurone Signale verrechnen: Erregende (EPSP) gegen hemmende (IPSP) Einflüsse.',
              diagram: {
                type: 'compare',
                title: 'EPSP vs. IPSP an der Postsynapse',
                columns: [
                  {
                    title: 'EPSP (erregend)',
                    items: [
                      'Meist Na⁺-Einstrom in die Zielzelle',
                      'Membran wird positiver (Depolarisation)',
                      'Nähert sich dem Schwellenwert (−55 mV)',
                      'Beispiel-Transmitter: Glutamat, ACh (Muskel)',
                    ],
                  },
                  {
                    title: 'IPSP (hemmend)',
                    items: [
                      'Meist Cl⁻-Einstrom oder K⁺-Ausstrom',
                      'Membran wird negativer (Hyperpolarisation)',
                      'Entfernt sich vom Schwellenwert',
                      'Beispiel-Transmitter: GABA, Glycin',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Warum führt ein Hemmstoff der Acetylcholinesterase (z. B. bestimmte Nervengifte oder gezielt dosierte Medikamente bei Myasthenia gravis) zu einer deutlich verstärkten Muskel- bzw. Synapsenaktivität?',
            steps: [
              'Normalzustand klären: Nach der Ausschüttung von Acetylcholin (ACh) in den synaptischen Spalt spaltet das Enzym **Acetylcholinesterase (AChE)** den Botenstoff sofort wieder, damit der Muskel entspannen kann.',
              'Wirkung des Hemmstoffs ableiten: Wird die AChE blockiert, bleibt ausgeschüttetes Acetylcholin viel länger intakt im synaptischen Spalt.',
              'Folge am Rezeptor bestimmen: Die ACh-Moleküle binden wiederholt an die postsynaptischen Rezeptoren → verstärkte und verlängerte Depolarisation.',
              'Klinische Einordnung: In niedriger, kontrollierter Dosis hilft das bei **Myasthenia gravis** (zu wenige funktionierende ACh-Rezeptoren); als hochdosiertes Gift droht dagegen eine gefährliche Dauerverkrampfung (inkl. Atemmuskulatur).',
            ],
            answer: 'Durch die Enzymhemmung wird Acetylcholin nicht abgebaut, verbleibt im synaptischen Spalt und erregt die Rezeptoren anhaltend stark.',
            checkpoint: {
              afterStep: 1,
              question: 'Welches Prinzip steckt ganz ähnlich hinter einem Serotonin-Wiederaufnahmehemmer (SSRI)?',
              options: [
                'Er blockiert die Wiederaufnahme von Serotonin in die Präsynapse, sodass mehr Serotonin länger im synaptischen Spalt wirken kann',
                'Er zerstört alle Serotonin-Rezeptoren auf der Zielzelle',
              ],
              correct: 0,
              explain: 'Genau! Beide Mechanismen verlängern die Verweildauer des Botenstoffs im Spalt — einmal über Enzymhemmung (AChE), einmal über Transporterhemmung (Reuptake).',
            },
            whatIf: {
              question: 'Was würde umgekehrt passieren, wenn ein Stoff die Calciumkanäle im Endknöpfchen vollständig blockiert?',
              answer: 'Es verschmelzen keine Vesikel mehr mit der Membran, es gelangt kein Transmitter in den Spalt, und die Signalübertragung reißt komplett ab.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke in der Synapsen-Grafik auf die Struktur, in der die Neurotransmitter vor ihrer Ausschüttung gespeichert sind.',
              diagram: {
                type: 'preset',
                preset: 'synapse',
                title: 'Chemische Synapse: Wo lagern die Botenstoffe?',
              },
              targetId: 'vesikel',
              hints: ['Gesucht sind die kleinen membranumhüllten Bläschen im präsynaptischen Endknöpfchen.'],
              explain: 'In den synaptischen **Vesikeln** lagern tausende Neurotransmitter-Moleküle, die auf den Ca²⁺-Einstrom hin per Exozytose freigesetzt werden.',
            },
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Ordne den Ablauf der Signalübertragung an einer chemischen Synapse in die korrekte Reihenfolge.',
              items: [
                'Aktionspotenzial erreicht das präsynaptische Endknöpfchen',
                'Spannungsgesteuerte Ca²⁺-Kanäle öffnen sich und Calcium strömt ein',
                'Vesikel verschmelzen mit der Membran und geben Neurotransmitter frei',
                'Transmitter diffundieren durch den Spalt und binden an Rezeptoren',
                'Reuptake oder enzymatischer Abbau beendet das Signal im Spalt',
              ],
              hints: ['Elektrischer Reiz → Ca²⁺ → Vesikel → Spalt & Rezeptor → Abschalten.'],
              explain: 'Diese fünf Schritte laufen an jeder chemischen Synapse in wenigen Millisekunden ab.',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verbinde jeden Neurotransmitter mit seiner charakteristischen Hauptfunktion im menschlichen Körper.',
              nodes: [
                { id: 'gaba', label: 'GABA', role: 'Transmitter' },
                { id: 'glutamat', label: 'Glutamat', role: 'Transmitter' },
                { id: 'ach', label: 'Acetylcholin', role: 'Transmitter' },
                { id: 'dopamin', label: 'Dopamin', role: 'Transmitter' },
                { id: 'hemmung', label: 'Wichtigste Hemmung im ZNS', role: 'Funktion' },
                { id: 'erregung', label: 'Wichtigste Erregung & Lernen', role: 'Funktion' },
                { id: 'muskel', label: 'Skelettmuskel-Ansteuerung', role: 'Funktion' },
                { id: 'antrieb', label: 'Belohnung, Antrieb & Feinmotorik', role: 'Funktion' },
              ],
              edgeKinds: [{ id: 'wirkt', label: 'steuert', tone: 'teal' }],
              expected: [
                { from: 'gaba', to: 'hemmung', kind: 'wirkt' },
                { from: 'glutamat', to: 'erregung', kind: 'wirkt' },
                { from: 'ach', to: 'muskel', kind: 'wirkt' },
                { from: 'dopamin', to: 'antrieb', kind: 'wirkt' },
              ],
              hints: ['GABA bremst, Glutamat gibt Gas, ACh wirkt an der motorischen Endplatte, Dopamin fehlt u. a. bei Parkinson.'],
              explain: 'Jeder Neurotransmitter deckt klar abgrenzbare neuronale Netzwerke und klinische Krankheitsbilder ab.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              prompt: 'Ergänze die Fachbegriffe zur Signalverarbeitung an der Synapse.',
              text: 'Ein erregendes postsynaptisches Potenzial ({{1}}) depolarisiert die Zielzelle Richtung Schwellenwert. Ein hemmendes Signal ({{2}}) entfernt sie davon. Damit kein Dauerreiz entsteht, werden viele Botenstoffe per {{3}} zurück in die Präsynapse transportiert.',
              gaps: [['EPSP'], ['IPSP'], ['Reuptake', 'Wiederaufnahme']],
              distractors: ['Myelin', 'Osmose'],
              hints: ['Die Abkürzungen stehen für Erregendes bzw. Inhibitorisches Postsynaptisches Potenzial.'],
              explain: 'Am Axonhügel entscheidet die Summe aller EPSPs und IPSPs darüber, ob ein neues Aktionspotenzial entsteht.',
            },
            {
              type: 'spotError',
              prompt: 'Boss-Check Pharmakologie der Synapse: Finde den Fehler in dieser Erklärung zur Wirkung von SSRI-Antidepressiva.',
              steps: [
                'Serotonin wird nach einem Aktionspotenzial aus präsynaptischen Vesikeln in den synaptischen Spalt abgegeben.',
                'Dort bindet es an spezifische Rezeptoren der nachgeschalteten Nervenzelle.',
                'Ein SSRI zerstört die Serotonin-Rezeptoren auf der Postsynapse, damit das Gehirn neues Serotonin produziert.',
                'Durch die gehemmte Wiederaufnahme bleibt Serotonin länger im synaptischen Spalt verfügbar.',
              ],
              errorIndex: 2,
              fixes: [
                'Ein SSRI blockiert selektiv den Serotonin-Wiederaufnahme-Transporter (SERT) an der Präsynapse — die Rezeptoren bleiben intakt.',
                'Serotonin wird gar nicht aus Vesikeln freigesetzt.',
                'Calcium verhindert die Freisetzung von Serotonin.',
              ],
              correctFix: 0,
              hints: ['Wofür steht das Kürzel SSRI? Selektiver Serotonin-Reuptake-Inhibitor (Wiederaufnahmehemmer)!'],
              explain: 'SSRI blockieren nicht die Rezeptoren, sondern den Rücktransporter (Reuptake) — dadurch erhöht sich die Serotonin-Verfügbarkeit im synaptischen Spalt.',
            },
          ],
        }),
      },

      /* ---------- Lektion 15 ---------- */
      {
        id: 'smed-l15',
        title: 'Gehirn, Rückenmark & Vegetatives Nervensystem',
        goal: 'Die vier Großhirnlappen, Kleinhirn und Hirnstamm funktionell zuordnen sowie Sympathikus (Fight-or-Flight) und Parasympathikus (Rest-and-Digest) sicher unterscheiden.',
        set: makeSet('smed-l15-set', now, {
          kind: 'general',
          topic: 'Gehirn, Rückenmark & Vegetatives Nervensystem',
          intro: 'Von bewusster Planung im Stirnlappen bis zum automatischen Herzschlag im Hirnstamm — unser Nervensystem arbeitet in einer hochspezialisierten Arbeitsteilung.',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Neuro-Fallakte: Wo sitzt die Ursache?',
            role: 'Neurologie-Detektiv:in',
            setting: 'In der neurologischen Ambulanz berichten Patient:innen über ganz unterschiedliche Ausfälle — Sehstörung, Schwindel oder Herzrasen unter Stress.',
            goal: 'Ordne Hirnareale zielgenau zu und steuere das Gleichgewicht zwischen Sympathikus und Parasympathikus.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Ein Schlag auf den Hinterkopf — welches Sinnesorgan blitzt auf?',
            text: 'Viele Menschen sehen nach einem heftigen Stoß am Hinterkopf kurz „Sterne“ oder Lichtblitze, obwohl die Augen völlig unverletzt sind. Welcher Hirnlappen liegt genau dort hinten?',
            analogy: 'Die Augen sind die Kameras vorne im Kopf, doch der Bildschirm für das Bild sitzt ganz hinten im Schädel.',
            check: {
              type: 'choice',
              q: 'Welcher Großhirnlappen verarbeitet unsere Sehreize am Hinterkopf?',
              options: [
                'Stirnlappen (Frontallappen)',
                'Hinterhauptslappen (Okzipitallappen)',
                'Schläfenlappen (Temporallappen)',
              ],
              correct: 1,
              why: 'Genau! Im **Hinterhauptslappen (Okzipitallappen)** liegt die primäre Sehrinde — eine mechanische Reizung dort erzeugt Lichtblitze.',
            },
          },
          glossary: [
            { term: 'ZNS / PNS', def: 'Zentrales Nervensystem (Gehirn + Rückenmark) vs. Peripheres Nervensystem (alle Nerven außerhalb von Schädel und Wirbelkanal).' },
            { term: 'Kleinhirn (Cerebellum)', def: 'Hirnregion unter dem Hinterhauptslappen für Gleichgewicht, flüssige Bewegungskoordination und motorisches Lernen.' },
            { term: 'Hirnstamm', def: 'Evolutionär ältester Hirnteil (Mittelhirn, Brücke, Medulla oblongata); steuert automatisch Atmung, Kreislauf und lebenswichtige Reflexe.' },
            { term: 'Sympathikus', def: 'Leistungs- und Aktivierungszweig des vegetativen Nervensystems („Fight-or-Flight“): mobilisiert blitzschnell Energie.' },
            { term: 'Parasympathikus', def: 'Erholungs- und Aufbauzweig („Rest-and-Digest“), maßgeblich über den Nervus vagus vermittelt: fördert Verdauung und Regeneration.' },
          ],
          bites: [
            {
              title: 'Die Landkarte des Gehirns: 4 Lappen, Kleinhirn & Hirnstamm',
              text: 'Unser **Großhirn** teilt sich in zwei Hälften (Hemisphären) und vier funktionale Lappen:\n- **Stirnlappen (Frontal):** Planen, Impulskontrolle, Persönlichkeit, Sprachproduktion (Broca-Areal) und bewusste Motorik.\n- **Scheitellappen (Parietal):** Tastsinn, Schmerz, Temperatur, Körperwahrnehmung und räumliche Orientierung.\n- **Hinterhauptslappen (Okzipital):** Das Sehzentrum für Farben, Formen und Bewegung.\n- **Schläfenlappen (Temporal):** Hören, Sprachverstehen (Wernicke-Areal) und über den tief liegenden **Hippocampus** das Abspeichern neuer Erinnerungen.\nDarunter koordinieren das **Kleinhirn** Gleichgewicht sowie flüssige Feinbewegungen (z. B. Fahrradfahren, Klavierspielen) und der **Hirnstamm** absolut lebensnotwendige Automatismen wie **Atmung, Herzfrequenz, Blutdruck und Schlucken**.',
              analogy: 'Das Großhirn ist die strategische Zentrale, das Kleinhirn der präzise Bewegungs-Choreograf und der Hirnstamm der unverzichtbare Autopilot im Maschinenraum.',
              takeaway: 'Frontal = Planen & Motorik · Parietal = Tasten & Raum · Okzipital = Sehen · Temporal = Hören, Sprache & Gedächtnis · Kleinhirn = Koordination · Hirnstamm = Lebensfunktionen.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Nach einem kleinen Schlaganfall kann ein Patient klar sprechen und sehen, aber er greift beim Einschenken ständig daneben und schwankt beim Gehen. Welcher Hirnteil ist typischerweise betroffen?',
                options: ['Kleinhirn', 'Hinterhauptslappen', 'Riechkolben'],
                correct: 0,
                why: 'Genau! Bewegungs-Feinabstimmung (Ataxie) und Gleichgewicht sind die Kernaufgaben des **Kleinhirns**.',
              },
            },
            {
              title: 'Rückenmark, Reflexe & Gliederung des Nervensystems',
              text: 'Das **Rückenmark** verläuft geschützt im knöchernen Wirbelkanal und verbindet Gehirn und Körper wie eine Datenautobahn — sensible Bahnen leiten Reize hinauf, motorische Befehle hinab. Bei akuter Gefahr wartet es nicht erst auf das bewusste Großhirn: Im **Eigen- oder Schutzreflex** (z. B. Wegziehen der Hand von einer heißen Platte) wird das Signal direkt im Rückenmark auf das motorische Neuron umgeschaltet — das spart wertvolle Millisekunden! Funktional trennen wir das periphere Nervensystem in das **somatische Nervensystem** (bewusste Wahrnehmung & Skelettmuskulatur) und das **vegetative (autonome) Nervensystem**, das innere Organe, Gefäße und Drüsen weitgehend unbewusst steuert.',
              analogy: 'Ein Schutzreflex ist wie ein lokaler Not-Aus-Schalter direkt an der Maschine: Er stoppt die Gefahr sofort, während die Zentrale (Gehirn) erst Sekundenbruchteile später den Bericht liest.',
              takeaway: 'Rückenmarksreflexe schützen in Millisekunden ohne Umweg über das Bewusstsein; das vegetative Nervensystem reguliert Organe automatisch.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Beim schnellen Wegziehen der Hand von einer heißen Herdplatte schaltet das Rückenmark die Bewegung aus, noch bevor der Schmerz im Großhirn voll bewusst wird.',
                answer: true,
                why: 'Genau! Deshalb zieht man die Hand erst weg und spürt erst einen Augenblick später den vollen Schmerz.',
              },
            },
            {
              title: 'Sympathikus vs. Parasympathikus: Gaspedal und Erholungsmodus',
              text: 'Das vegetative Nervensystem balanciert unsere Organe über zwei meist gegensätzlich wirkende Äste (plus das eigenständige **enterische Nervensystem** im Darm):\n- **Sympathikus („Fight-or-Flight“):** Aktiviert bei Gefahr, Sport oder Stress (Botenstoff am Organ meist **Noradrenalin**). Herzfrequenz und Blutdruck steigen, **Bronchien und Pupillen weiten sich**, Leber gibt Glukose frei, Verdauung und Blasenentleerung werden gedrosselt.\n- **Parasympathikus („Rest-and-Digest“):** Dominiert in Ruhe und nach dem Essen (Hauptnerv: **Nervus vagus**, Botenstoff: **Acetylcholin**). Herzschlag verlangsamt sich, **Verdauung, Speichelfluss und Regeneration** laufen auf Hochtouren, Pupillen verengen sich.',
              contrast: {
                myth: '„Der Sympathikus ist schlecht (Stress) und der Parasympathikus ist immer gut.“',
                reality: 'Beide sind lebenswichtig und arbeiten wie ein feines Pendel! Ohne Sympathikus könnten wir morgens nicht einmal aufstehen, ohne dass der Blutdruck absackt; erst **chronisches** Ungleichgewicht ohne Erholungsphasen macht krank.',
                why: 'Gesunde Belastbarkeit zeigt sich an einer hohen **Herzfrequenzvariabilität (HRV)** — dem flexiblen Wechsel zwischen Aktivierung und Entspannung.',
              },
              takeaway: 'Sympathikus mobilisiert (Puls↑, Bronchien weit, Verdauung↓); Parasympathikus regeneriert (Puls↓, Verdauung↑, Speichel↑).',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Welche Kombination von Körperreaktionen zeigt eine deutliche Aktivierung des **Sympathikus** an?',
                options: [
                  'Herzschlag sinkt, Pupillen eng, starke Darmbewegung',
                  'Herzschlag steigt, Bronchien weiten sich, Pupillen weit, Mund wird trocken',
                  'Speichelfluss steigt, Blutdruck fällt stark ab, Bronchien verengen sich',
                ],
                correct: 1,
                why: 'Genau! Bei Sympathikus-Aktivierung braucht der Körper maximal Sauerstoff (weite Bronchien), mehr Durchblutung der Muskeln (Puls↑) und drosselt Speichel/Verdauung.',
              },
            },
          ],
          figures: [
            {
              caption: 'Interaktive Karte des menschlichen Gehirns: Alle vier Großhirnlappen, Kleinhirn und Hirnstamm im Überblick.',
              diagram: {
                type: 'preset',
                preset: 'gehirn',
                title: 'Areale des menschlichen Gehirns',
              },
            },
            {
              caption: 'Struktur des Nervensystems: Von ZNS und PNS bis zu Sympathikus und Parasympathikus.',
              diagram: nervousSystemHierarchy,
            },
            {
              caption: 'Direkter Vergleich der Organwirkungen von Sympathikus und Parasympathikus.',
              diagram: {
                type: 'compare',
                title: 'Sympathikus vs. Parasympathikus',
                columns: [
                  {
                    title: 'Sympathikus (Fight-or-Flight)',
                    items: [
                      'Herzfrequenz & Blutdruck steigen',
                      'Bronchien weiten sich (mehr O₂)',
                      'Pupillen weiten sich (Mydriasis)',
                      'Verdauung & Speichelfluss gedrosselt',
                      'Energiefreisetzung (Glukose↑)',
                    ],
                  },
                  {
                    title: 'Parasympathikus (Rest-and-Digest)',
                    items: [
                      'Herzfrequenz sinkt (Erholung)',
                      'Bronchien verengen sich leicht',
                      'Pupillen verengen sich (Miosis)',
                      'Verdauung & Speichelfluss aktiv',
                      'Energiespeicherung & Zellreparatur',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Bei einem Verkehrsunfall droht einer Person eine Verletzung am Übergang zwischen Schädel und Halswirbelsäule. Warum sind Verletzungen im Bereich des **Hirnstamms** oft unmittelbar lebensbedrohlicher als umschriebene Schäden im Scheitellappen?',
            steps: [
              'Funktion des Scheitellappens klären: Er verarbeitet Tastsinn, Schmerz und räumliche Orientierung — ein Ausfall führt zu Taubheit oder Orientierungsproblemen, ist aber nicht sofort tödlich.',
              'Funktion des Hirnstamms klären: Hier liegen das **Atemzentrum** und das **Kreislaufzentrum** sowie der Schutzreflex für Husten und Schlucken.',
              'Folge ableiten: Fällt der Hirnstamm aus, können spontane Atmung und Blutdruckregulation sofort versagen.',
              'Konsequenz: Deshalb prüft die Notfallmedizin bei Bewusstlosen immer zuerst Atemwege, Atmung und Kreislauf (ABC) und schützt die Halswirbelsäule.',
            ],
            answer: 'Der Hirnstamm steuert lebenswichtige Grundfunktionen (Atmung, Herz-Kreislauf, Schutzreflexe) — sein Ausfall ist sofort akut lebensbedrohlich.',
            checkpoint: {
              afterStep: 1,
              question: 'Welcher Hirnteil wäre dagegen betroffen, wenn jemand nach einem Schlaganfall zwar normal atmet, aber plötzlich auf einer Seite nichts mehr sieht?',
              options: ['Hinterhauptslappen (Okzipitallappen)', 'Hirnstamm'],
              correct: 0,
              explain: 'Richtig! Das Sehzentrum sitzt im Hinterhauptslappen (Okzipitallappen).',
            },
            whatIf: {
              question: 'Warum kann man das Herz nach einem plötzlichen Schreck durch langsames, verlängertes Ausatmen spürbar beruhigen?',
              answer: 'Langes Ausatmen stimuliert den **Nervus vagus** (Parasympathikus), der die Herzfrequenz physiologisch sofort etwas abbremst (respiratorische Sinusarrhythmie).',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke in der Gehirn-Grafik auf den Bereich, der Gleichgewicht und flüssige Bewegungskoordination steuert.',
              diagram: {
                type: 'preset',
                preset: 'gehirn',
                title: 'Gehirn-Anatomie: Koordination & Gleichgewicht',
              },
              targetId: 'kleinhirn',
              hints: ['Schau hinten unten unterhalb des Hinterhauptslappens.'],
              explain: 'Das **Kleinhirn** stimmt Kraft, Timing und Gleichgewicht aller Bewegungen im Millisekundenbereich ab.',
            },
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Klicke auf den Hirnabschnitt, der lebenswichtige Automatismen wie Atmung, Herzschlag und Blutdruck steuert.',
              diagram: {
                type: 'preset',
                preset: 'gehirn',
                title: 'Gehirn-Anatomie: Lebenswichtige Basisfunktionen',
              },
              targetId: 'hirnstamm',
              hints: ['Es ist die zentrale Verbindung zwischen Gehirn und Rückenmark ganz unten.'],
              explain: 'Der **Hirnstamm** bildet das lebenswichtige Steuerzentrum für Atmung, Kreislauf und Schutzreflexe.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede körperliche Reaktion dem dominierenden Zweig des vegetativen Nervensystems zu.',
              groups: ['Sympathikus (Fight-or-Flight)', 'Parasympathikus (Rest-and-Digest)'],
              items: [
                { text: 'Bronchien weiten sich für maximale Sauerstoffaufnahme', group: 0 },
                { text: 'Magen-Darm-Peristaltik und Verdauungssäfte laufen aktiv', group: 1 },
                { text: 'Herzschlag beschleunigt sich und Pupillen werden weit', group: 0 },
                { text: 'Herzfrequenz sinkt und wässriger Speichelfluss nimmt zu', group: 1 },
                { text: 'Leber setzt rasch Glukose aus Glykogenreserven frei', group: 0 },
                { text: 'Pupillen verengen sich bei ruhigem Lesen im Licht', group: 1 },
              ],
              hints: ['Leistung & Flucht = Sympathikus; Verdauen & Erholen = Parasympathikus.'],
              explain: 'Das feine Zusammenspiel beider Äste passt jeden Organzustand sekundenschnell an die aktuelle Situation an.',
            },
            makeLabelTask(
              'Beschrifte die Hauptäste in der Gliederung des menschlichen Nervensystems.',
              nervousSystemHierarchy,
              [0, 1, 2, 3],
              ['Unter dem gesamten Nervensystem trennen sich ZNS, somatisches PNS und vegetatives PNS.'],
              'ZNS (Gehirn + Rückenmark) und PNS (somatisch + vegetativ) arbeiten nahtlos zusammen.',
            ),
            {
              type: 'scenario',
              prompt: 'Boss-Szenario Vegetatives Gleichgewicht: Du hältst gleich einen wichtigen Vortrag — dein Puls rast (118/min), der Mund ist trocken. Steuere dein autonomes Nervensystem klug!',
              meters: [
                { id: 'puls', label: 'Herzfrequenz', init: 118, min: 55, max: 145, unit: '/min' },
                { id: 'ruhe', label: 'Vagus-Balance', init: 30, min: 0, max: 100, unit: '%' },
              ],
              start: 's1',
              nodes: [
                {
                  id: 's1',
                  text: '5 Minuten vor dem Vortrag bemerkst du Herzklopfen, schwitzige Hände und einen trockenen Mund — dein Sympathikus feuert auf Hochtouren. Wie reagierst du zuerst?',
                  choices: [
                    {
                      text: 'Ich ordne die Reaktion als normale Sympathikus-Energie ein und atme 6 Mal langsam aus (4 s ein, 6–8 s aus), um den Nervus vagus anzuregen.',
                      next: 's2_calm',
                      score: 2,
                      feedback: 'Stark! Verlängertes Ausatmen aktiviert den Parasympathikus (N. vagus) und senkt die Herzfrequenz physiologisch.',
                      effects: { puls: -22, ruhe: 30 },
                    },
                    {
                      text: 'Ich trinke schnell zwei doppelte Espressos und atme hektisch flach weiter, um „wach“ zu bleiben.',
                      next: 's2_wired',
                      score: 0,
                      feedback: 'Koffein + flache Hyperventilation verstärken die Sympathikus-Aktivierung noch weiter.',
                      effects: { puls: 16, ruhe: -15 },
                    },
                  ],
                },
                {
                  id: 's2_calm',
                  text: 'Dein Puls ist spürbar ruhiger. Nach dem gelungenen Vortrag spürst du Hunger und leichte Müdigkeit. Was passt biologisch jetzt am besten?',
                  choices: [
                    {
                      text: 'Eine kurze Pause mit Wasser und ruhigem Essen — dem Parasympathikus („Rest-and-Digest“) bewusst Raum für Erholung und Verdauung geben.',
                      next: 'end_best',
                      score: 2,
                      feedback: 'Optimal! Nach sympathischer Leistung braucht der Körper die parasympathische Gegenphase zur Regeneration.',
                      effects: { puls: -18, ruhe: 35 },
                    },
                    {
                      text: 'Ohne Pause sofort in die nächste stressige Konfliktbesprechung stürzen.',
                      next: 'end_ok',
                      score: 1,
                      feedback: 'Kurzfristig machbar, aber dauerhaft fehlende Erholungsphasen halten den Sympathikus chronisch oben.',
                      effects: { puls: 10, ruhe: -10 },
                    },
                  ],
                },
                {
                  id: 's2_wired',
                  text: 'Dein Herz hämmert noch stärker und die Stimme zittert. Wie holst du dir unmittelbar vor dem ersten Satz Kontrolle zurück?',
                  choices: [
                    {
                      text: 'Schultern bewusst senken, einen Schluck Wasser trinken und zweimal tief mit langer Ausatmung ausatmen.',
                      next: 'end_ok',
                      score: 2,
                      feedback: 'Gute Kurskorrektur! Der Vagus-Bremsimpuls wirkt bereits innerhalb weniger Atemzüge.',
                      effects: { puls: -20, ruhe: 25 },
                    },
                    {
                      text: 'Noch schneller sprechen, um alles in 2 Minuten hinter mich zu bringen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Hektik hält die Alarmreaktion aufrecht und verschlechtert Atmung und Konzentration.',
                      effects: { puls: 10, ruhe: -10 },
                    },
                  ],
                },
                {
                  id: 'end_best',
                  text: 'Perfekt reguliert! Du hast die Sympathikus-Aktivierung produktiv genutzt und das vegetative Pendel gezielt in den Parasympathikus zurückgeführt.',
                  choices: [],
                },
                {
                  id: 'end_ok',
                  text: 'Solide gelöst: Du hast gemerkt, wie direkt Atmung und Pausen dein vegetatives Nervensystem beeinflussen.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Dauer-Sympathikus! Ohne parasympathische Gegenregulation bleibt das System im Alarmmodus. Probier den Vagus-Weg direkt nochmal.',
                  choices: [],
                },
              ],
              hints: ['Langes Ausatmen und bewusste Erholung stärken den Parasympathikus (N. vagus).'],
              explain: 'Sympathikus und Parasympathikus ergänzen sich — die bewusste Atmung ist der schnellste willkürliche Zugang zum autonomen Nervensystem.',
            },
          ],
        }),
      },

      /* ---------- Lektion 16 ---------- */
      {
        id: 'smed-l16',
        title: 'Endokrines System & Regelkreise',
        goal: 'Hormone und das Prinzip der negativen Rückkopplung am Beispiel der Hypothalamus-Hypophysen-Schilddrüsen-Achse (T₃/T₄) und der Stresshormone (Cortisol/Adrenalin) sicher anwenden.',
        set: makeSet('smed-l16-set', now, {
          kind: 'general',
          topic: 'Endokrines System & Regelkreise',
          intro: 'Während Nerven in Millisekunden funken, steuert das Hormonsystem über das Blut langfristige Prozesse wie Stoffwechsel, Wachstum, Blutzucker und Stressanpassung — wie ein präziser Thermostat.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Thermostat des Körpers: Regelkreise knacken',
            role: 'Endokrinologie-Analyst:in',
            setting: 'Ein Laborbefund zeigt ein stark erhöhtes TSH bei niedrigem freien T₄ — auf den ersten Blick verwirrend, doch mit der negativen Rückkopplung völlig logisch.',
            goal: 'Verstehe die Hierarchie von Hypothalamus, Hypophyse und Zieldrüsen und leite Hormonstörungen direkt aus dem Regelkreis ab.',
          },
          glossary: [
            { term: 'Endokrine Drüse', def: 'Drüse ohne Ausführungsgang, die Hormone direkt ins Blut abgibt (z. B. Schilddrüse, Nebenniere, Hypophyse).' },
            { term: 'Hypothalamus & Hypophyse', def: 'Oberste Hormon-Schaltzentrale im Zwischenhirn: Der Hypothalamus steuert die Hirnanhangsdrüse (Hypophyse), diese lenkt periphere Drüsen.' },
            { term: 'Negative Rückkopplung', def: 'Selbstregulierendes Prinzip: Steigt das Endhormon (z. B. T₃/T₄ oder Cortisol), bremst es seine eigenen Steuerhormone (TRH/TSH bzw. CRH/ACTH).' },
            { term: 'T₃ & T₄ (Schilddrüsenhormone)', def: 'Jodhaltige Hormone (Trijodthyronin & Thyroxin), die Grundumsatz, Körpertemperatur, Herzfrequenz und Entwicklung regulieren.' },
            { term: 'Cortisol', def: 'Lebenswichtiges Steroidhormon der Nebennierenrinde: stellt bei anhaltendem Stress Energie bereit und wirkt entzündungshemmend.' },
          ],
          bites: [
            {
              title: 'Nervenfunk vs. Hormonpost: Wie Hormone Zielzellen erreichen',
              text: 'Das **endokrine System** besteht aus Hormondrüsen (z. B. Hypophyse, Schilddrüse, Bauchspeicheldrüse, Nebennieren, Keimdrüsen), die chemische Botenstoffe (**Hormone**) direkt in den Blutkreislauf abgeben. Obwohl ein Hormon mit dem Blut fast jedes Organ erreicht, reagiert nur jene **Zielzelle**, die den exakt passenden **Rezeptor** besitzt. Dabei unterscheiden wir zwei große Klassen: **Wasserlösliche Peptid- und Aminosäurehormone** (z. B. Insulin, Adrenalin) binden an Rezeptoren auf der Zelloberfläche und wirken schnell; **fettlösliche Steroid- und Schilddrüsenhormone** (z. B. Cortisol, Östrogen, $\\text{T}_3/\\text{T}_4$) durchqueren die Zellmembran und verändern im Zellkern direkt die Genaktivität — langsamer, dafür nachhaltig über Stunden bis Tage.',
              analogy: 'Das Nervensystem ist ein direktes Glasfaserkabel zu einem einzelnen Empfänger; das Hormonsystem ist ein Radiosender — jeder empfängt die Welle, aber nur Radios auf der richtigen Frequenz (Rezeptor) spielen die Musik.',
              takeaway: 'Hormone reisen im Blut zu allen Organen, wirken aber streng spezifisch nur an Zellen mit passendem Rezeptor.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum wirkt ein Hormon wie TSH im gesamten Blutkreislauf praktisch ausschließlich auf die Schilddrüse?',
                options: [
                  'Weil das Blut TSH nur in die Halsschlagader leitet',
                  'Weil nur die Zielzellen der Schilddrüse passende TSH-Rezeptoren tragen',
                  'Weil TSH außerhalb des Halses sofort verdampft',
                ],
                correct: 1,
                why: 'Genau! Die Spezifität entsteht nach dem Schlüssel-Schloss-Prinzip über die passenden Rezeptoren der Zielzellen.',
              },
            },
            {
              title: 'Hypothalamus-Hypophysen-Achse & Schilddrüse (T₃/T₄)',
              text: 'Die wichtigste Steuerkaskade beginnt im **Hypothalamus** (Zwischenhirn), der Nerven- und Hormonsystem verknüpft. Am Beispiel der **Schilddrüse (HPT-Achse)**:\n1. Der Hypothalamus schüttet **TRH** aus.\n2. TRH regt die **Hypophyse** (Hirnanhangsdrüse) an, **TSH** (Thyreoidea-stimulierendes Hormon) ins Blut abzugeben.\n3. TSH stimuliert die **Schilddrüse**, aus Jod die Hormone **$T_4$ (Thyroxin)** und das biologisch noch aktivere **$T_3$ (Trijodthyronin)** zu bilden.\n4. **$T_3/T_4$** steigern den Grundumsatz, die Wärmeproduktion und die Empfindlichkeit des Herzens.\n5. Entscheidend ist die **negative Rückkopplung**: Sobald genug $T_3/T_4$ im Blut zirkuliert, **hemmen** sie Hypothalamus und Hypophyse → TRH und TSH sinken wieder ab!',
              analogy: 'Genau wie eine Heizung mit Thermostat: Ist der Raum zu kalt (zu wenig $T_3/T_4$), dreht der Thermostat (Hypophyse) das Ventil (**TSH**) voll auf. Ist es warm genug, schaltet er automatisch wieder herunter.',
              contrast: {
                myth: '„Ein sehr hoher TSH-Wert bedeutet immer eine Schilddrüsenüberfunktion.“',
                reality: 'Genau umgekehrt! Bei einer **primären Schilddrüsenunterfunktion** produziert die Schilddrüse zu wenig $T_3/T_4$ — die negative Bremse fehlt, weshalb die Hypophyse verzweifelt **sehr viel TSH** ausschüttet!',
                why: 'Wer die negative Rückkopplung verstanden hat, verwechselt Über- und Unterfunktion im Labor nie wieder.',
              },
              takeaway: 'Negative Rückkopplung hält Hormonspiegel im Gleichgewicht: Zu wenig $T_3/T_4$ → hohes TSH (Unterfunktion); zu viel $T_3/T_4$ → unterdrücktes TSH (Überfunktion).',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Bei einer Patientin ist der TSH-Wert extrem niedrig (kaum messbar), während freies $T_3$ und $T_4$ deutlich erhöht sind. Worauf weist dieses Muster hin?',
                options: [
                  'Primäre Schilddrüsenüberfunktion (Hyperthyreose): zu viel T₃/T₄ bremst TSH per negativer Rückkopplung',
                  'Primäre Schilddrüsenunterfunktion (Hypothyreose)',
                  'Völlig normaler Ruhezustand nach dem Essen',
                ],
                correct: 0,
                why: 'Genau! Die Schilddrüse produziert zu viel $T_3/T_4$, was über die negative Rückkopplung die TSH-Ausschüttung der Hypophyse drosselt.',
              },
            },
            {
              title: 'Zwei Stress-Systeme: Adrenalin (Sekunden) vs. Cortisol (Minuten bis Stunden)',
              text: 'Auf eine akute Bedrohung reagiert die **Nebenniere** zweistufig:\n- **Schnelle Achse (Nebennierenmark):** Direkt vom Sympathikus angesteuert, schüttet es in Sekunden **Adrenalin** (und Noradrenalin) ins Blut aus — Puls, Blutdruck und Muskelbereitschaft schnellen sofort hoch.\n- **Nachhaltige HPA-Achse (Nebennierenrinde):** Der Hypothalamus sendet **CRH** → Hypophyse sendet **ACTH** → Nebennierenrinde schüttet **Cortisol** aus. Cortisol mobilisiert über Minuten bis Stunden Blutzucker (Glukoneogenese), hält den Blutdruck stabil und bremst überschießende Entzündungen. Auch hier schützt **negative Rückkopplung** das System — außer bei **chronischem Dauerstress**, der die empfindliche Regulation dauerhaft belasten kann.',
              pitfall: 'Cortisol wird oft pauschal als „böses Stresshormon“ verteufelt. Tatsächlich ist es **absolut lebensnotwendig**: Es weckt uns morgens mit einem natürlichen Peak, stabilisiert Kreislauf und Blutzucker und schützt vor Entgleisungen des Immunsystems!',
              takeaway: 'Adrenalin liefert die Sekunden-Reaktion aus dem Nebennierenmark; Cortisol sichert über die HPA-Achse die anhaltende Stressanpassung.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Adrenalin stammt aus dem Nebennierenmark für die blitzschnelle Reaktion, während Cortisol über die HPA-Achse (CRH → ACTH) aus der Nebennierenrinde freigesetzt wird.',
                answer: true,
                why: 'Richtig! Beide sitzen in derselben Drüse (Nebenniere), gehören aber zu zwei unterschiedlich regulierten Systemen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Zwei Kommunikationswege im Körper: Schnelles Nervennetz und anhaltende Hormonsteuerung im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Nervensystem vs. Hormonsystem',
                columns: [
                  {
                    title: 'Nervensystem',
                    items: [
                      'Signal: elektrisch (AP) + lokal chemisch',
                      'Geschwindigkeit: Millisekunden',
                      'Wirkdauer: sehr kurz & punktuell',
                      'Ziel: definierte Zielzelle über Synapse',
                    ],
                  },
                  {
                    title: 'Hormonsystem (Endokrin)',
                    items: [
                      'Signal: Hormone im Blutkreislauf',
                      'Geschwindigkeit: Sekunden bis Stunden',
                      'Wirkdauer: Minuten bis Tage',
                      'Ziel: alle Zellen mit passendem Rezeptor',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Die Hypothalamus-Hypophysen-Schilddrüsen-Achse (HPT): Stimulation von oben, negative Rückkopplung von unten.',
              diagram: hptAxisFlow,
            },
            {
              caption: 'Die HPA-Stressachse: Vom Stressor über CRH und ACTH bis zur Cortisol-Ausschüttung und Selbstbegrenzung.',
              diagram: {
                type: 'cycle',
                title: 'HPA-Stressachse & Cortisol-Regelkreis',
                steps: [
                  'Stressor aktiviert Hypothalamus (CRH)',
                  'Hypophyse schüttet ACTH ins Blut aus',
                  'Nebennierenrinde bildet Cortisol',
                  'Energiebereitstellung & Entzündungsbremse',
                  'Cortisol hemmt CRH & ACTH (Feedback)',
                ],
                highlight: 'Cortisol hemmt CRH & ACTH (Feedback)',
              },
            },
          ],
          example: {
            problem: 'Frau M. (36) klagt seit Monaten über ständige Müdigkeit, Frieren, Gewichtszunahme und verlangsamten Puls. Ihr Hausarzt misst: **TSH = 14,2 mU/L** (stark erhöht, Norm ~0,4–4,0) und **freies T₄ = niedrig**. Wie erklärst du ihr diesen Befund verständlich?',
            steps: [
              'Symptome einordnen: Müdigkeit, Frieren und langsamer Stoffwechsel passen klassisch zu einem **Mangel an Schilddrüsenhormonen** (Hypothyreose).',
              'Zieldrüse prüfen: Freies $T_4$ ist tatsächlich zu niedrig — die Schilddrüse produziert zu wenig Hormon.',
              'Negative Rückkopplung anwenden: Weil zu wenig $T_4$ im Blut ist, fällt das „Stopp-Signal“ an die Hypophyse weg. Die Hypophyse ruft immer lauter nach Hormon und schüttet viel **TSH** aus.',
              'Diagnose & Ausblick: Es liegt eine **primäre Schilddrüsenunterfunktion** vor (häufig z. B. Hashimoto-Thyreoiditis), die ärztlich abgeklärt und meist gut mit Schilddrüsenhormon (L-Thyroxin) ausgeglichen werden kann.',
            ],
            answer: 'Hohes TSH + niedriges fT₄ = primäre Hypothyreose: Die Schilddrüse liefert zu wenig T₄, weshalb die Hypophyse die TSH-Steuerung hochfährt.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum sinkt der TSH-Wert nach einigen Wochen korrekter L-Thyroxin-Gabe wieder in den Normbereich?',
              options: [
                'Weil der wieder normale T₄-Spiegel über negative Rückkopplung die Hypophyse beruhigt',
                'Weil L-Thyroxin die Hypophyse dauerhaft zerstört',
              ],
              correct: 0,
              explain: 'Genau! Sobald genug Schilddrüsenhormon im Blut ankommt, greift das negative Feedback wieder.',
            },
            whatIf: {
              question: 'Was würde es bedeuten, wenn gleichzeitig **TSH niedrig** UND **fT₄ niedrig** wären?',
              answer: 'Dann liegt der Fehler eine Etage höher — an der **Hypophyse** (sekundäre Hypothyreose), weil sie trotz Hormonmangels kein TSH ausschüttet.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verknüpfe den Schilddrüsen-Regelkreis (HPT-Achse) mit den richtigen Pfeilarten (stimuliert vs. hemmt).',
              nodes: [
                { id: 'hypo', label: 'Hypothalamus (TRH)', role: 'Zentrale' },
                { id: 'pit', label: 'Hypophyse (TSH)', role: 'Schaltstelle' },
                { id: 'thy', label: 'Schilddrüse (T₃/T₄)', role: 'Zieldrüse' },
              ],
              edgeKinds: [
                { id: 'stim', label: 'stimuliert (+)', tone: 'teal' },
                { id: 'hemmt', label: 'hemmt (− Feedback)', tone: 'berry' },
              ],
              expected: [
                { from: 'hypo', to: 'pit', kind: 'stim' },
                { from: 'pit', to: 'thy', kind: 'stim' },
                { from: 'thy', to: 'pit', kind: 'hemmt' },
                { from: 'thy', to: 'hypo', kind: 'hemmt' },
              ],
              hints: ['Von oben nach unten wird stimuliert (+); T₃/T₄ bremsen beide übergeordneten Stationen (−).'],
              explain: 'Erst die doppelte Rückkopplung an Hypophyse und Hypothalamus hält den Schilddrüsen-Hormonspiegel bemerkenswert stabil.',
            },
            makeLabelTask(
              'Beschrifte die Stationen der Schilddrüsen-Regelkette (HPT-Achse).',
              hptAxisFlow,
              [0, 1, 2, 4],
              ['Von TRH über TSH zu T₃/T₄ — und am Ende bremst die negative Rückkopplung.'],
              'Die HPT-Achse ist das Lehrbuchbeispiel für hierarchische Hormonsteuerung im Menschen.',
            ),
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Aussage dem passenden Hormonsystem zu.',
              groups: ['Schilddrüse (T₃/T₄)', 'Nebennierenmark (Adrenalin)', 'Nebennierenrinde (Cortisol)'],
              items: [
                { text: 'Steigert dauerhaft Grundumsatz und Wärmeproduktion; benötigt Jod', group: 0 },
                { text: 'Blitzschnelle Ausschüttung in Sekunden auf direkten Sympathikus-Impuls', group: 1 },
                { text: 'Gesteuert über CRH und ACTH (HPA-Achse); wirkt entzündungshemmend', group: 2 },
                { text: 'Gesteuert über TRH und TSH (HPT-Achse)', group: 0 },
                { text: 'Steroidhormon mit natürlichem Morgen-Peak für Wachheit & Blutzucker', group: 2 },
                { text: 'Erhöht sofort Puls und Bronchienweite bei akutem Schreck', group: 1 },
              ],
              hints: ['Jod/TSH = Schilddrüse; Sekunden-Alarm = Adrenalin; ACTH/Steroid = Cortisol.'],
              explain: 'Jede Drüse deckt ein eigenes Zeitspektrum ab — von Sekunden (Adrenalin) über Stunden (Cortisol) bis Tage (T₄).',
            },
            {
              type: 'calc',
              afterBite: 1,
              problem: 'Ein Laborbefund zeigt: **TSH stark erniedrigt (< 0,05 mU/L)**, **freies T₃ und T₄ deutlich erhöht**. Der Patient klagt über Herzrasen, Schwitzen, innere Unruhe und Gewichtsverlust trotz gutem Appetit. Welche Diagnose passt zu diesem Regelkreis-Muster?',
              answer: {
                type: 'choice',
                value: 'Primäre Schilddrüsenüberfunktion (Hyperthyreose)',
                options: [
                  'Primäre Schilddrüsenüberfunktion (Hyperthyreose)',
                  'Primäre Schilddrüsenunterfunktion (Hypothyreose)',
                  'Cortisol-Mangel der Nebennierenrinde',
                  'Isolierter Adrenalinmangel im Nebennierenmark',
                ],
              },
              hints: ['Hohes T₃/T₄ treibt den Stoffwechsel an und drückt über negative Rückkopplung den TSH-Wert nach unten.'],
              steps: [
                'Klinik prüfen: Herzrasen, Schwitzen, Gewichtsverlust = typischer Überschuss an Schilddrüsenhormonen.',
                'Hormonspiegel prüfen: fT₃/fT₄ erhöht bestätigt die Überproduktion in der Schilddrüse.',
                'TSH über negative Rückkopplung prüfen: Hohe T₃/T₄-Spiegel hemmen die Hypophyse → TSH fällt stark ab.',
              ],
            },
            {
              type: 'case',
              facts: 'Ein 28-jähriger Mann nimmt wegen eines schweren chronischen Asthmas seit mehreren Monaten hochdosierte Cortison-Tabletten (synthetisches Glucocorticoid) ein. Weil es ihm besser geht, überlegt er, die Tabletten von heute auf morgen komplett wegzulassen.',
              question: 'Erkläre anhand der HPA-Achse und der negativen Rückkopplung, warum abruptes Absetzen einer langfristigen hochdosierten Cortison-Therapie gefährlich ist und wie ärztlich vorgegangen wird.',
              rubric: [
                { criterion: 'Negative Rückkopplung korrekt erklärt: Hohe äußere Glucocorticoid-Spiegel hemmen Hypothalamus (CRH) und Hypophyse (ACTH)', points: 3 },
                { criterion: 'Folge für die Nebennierenrinde benannt: Eigene Cortisol-Produktion wird heruntergefahren (Nebennierenrinden-Suppression)', points: 3 },
                { criterion: 'Risiko bei abruptem Stopp erkannt: Akuter Cortisolmangel (Blutdruckabfall, Schwäche, lebensbedrohliche Addison-Krise)', points: 2 },
                { criterion: 'Richtiges Vorgehen: Schrittweises Ausschleichen nach ärztlichem Plan, damit die HPA-Achse wieder anspringt', points: 2 },
              ],
              solution: 'Durch die monatelange Einnahme von Cortison registrieren Hypothalamus und Hypophyse dauerhaft hohe Glucocorticoid-Spiegel und drosseln über negative Rückkopplung die Ausschüttung von CRH und ACTH. Ohne ACTH-Anreiz fährt die eigene Nebennierenrinde die Cortisol-Produktion stark herunter. Setzt man die Tabletten abrupt ab, entsteht sofort ein gefährlicher Cortisolmangel (bis hin zur akuten Nebennierenkrise mit Kreislaufversagen). Deshalb muss eine längere hochdosierte Cortison-Therapie immer langsam und ärztlich begleitet „ausgeschlichen“ werden, damit die HPA-Achse schrittweise wieder aufwacht.',
              hints: [
                'Denk an die Heizung: Wenn ein Heizlüfter (Tablette) monatelang heizt, schaltet die eigene Zentralheizung (Nebenniere) komplett ab.',
                'Was passiert, wenn der Heizlüfter mitten im Winter plötzlich ausgesteckt wird?',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('smed-st4-test', now, {
      kind: 'general',
      topic: 'Stufentest Stufe 4: Nervensystem, Gehirn & Hormone',
      intro: 'Teste dein Wissen aus Stufe 4: 5 praxisnahe Aufgaben zu Aktionspotenzial, Synapse, Gehirnarealen, vegetativem Nervensystem und Hormon-Regelkreisen.',
      tasks: [
        {
          type: 'hotspot',
          prompt: 'Klicke in der Gehirn-Grafik auf das Sehzentrum (den Hinterhauptslappen).',
          diagram: {
            type: 'preset',
            preset: 'gehirn',
            title: 'Stufentest Gehirn: Wo werden Sehreize verarbeitet?',
          },
          targetId: 'okzipital',
          hints: ['Es liegt ganz hinten im Großhirn, oberhalb des Kleinhirns.'],
          explain: 'Der **Hinterhauptslappen (Okzipitallappen)** beherbergt die Sehrinde.',
        },
        {
          type: 'order',
          prompt: 'Bringe die Signalübertragung vom Reiz am Axonhügel bis zur Zielzelle an der chemischen Synapse in die richtige Reihenfolge.',
          items: [
            'Schwellenwert (−55 mV) wird erreicht → Na⁺-Einstrom löst Aktionspotenzial aus',
            'AP springt saltatorisch über Ranvier-Schnürringe zum Endknöpfchen',
            'Ca²⁺-Kanäle öffnen sich und lösen die Vesikel-Exozytose aus',
            'Neurotransmitter binden an Rezeptoren der postsynaptischen Membran',
          ],
          hints: ['Erst entsteht das AP, dann wandert es zum Endknöpfchen, dann kommt Ca²⁺, dann Rezeptorbindung.'],
          explain: 'Elektrische Weiterleitung und chemische Übersetzung greifen nahtlos ineinander.',
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Funktion dem richtigen Steuerungssystem zu.',
          groups: ['Sympathikus', 'Parasympathikus', 'Endokrine HPT-/HPA-Achse'],
          items: [
            { text: 'Bronchien erweitern und Puls in Sekunden hochfahren', group: 0 },
            { text: 'Über Nervus vagus Herzfrequenz senken und Verdauung fördern', group: 1 },
            { text: 'Grundumsatz über TRH → TSH → T₃/T₄ langfristig regulieren', group: 2 },
            { text: 'Cortisol-Ausschüttung über CRH → ACTH steuern', group: 2 },
            { text: 'Pupillen bei akuter Gefahr rasch erweitern', group: 0 },
            { text: 'Speichelfluss und Regeneration nach einer Mahlzeit steigern', group: 1 },
          ],
          hints: ['Schnelle Alarm-Organreaktion = Sympathikus; Ruhe/Verdauung = Parasympathikus; Hormonachsen = Endokrin.'],
          explain: 'Vegetatives Nervensystem und endokrine Achsen steuern den Körper auf unterschiedlichen Zeitskalen.',
        },
        {
          type: 'cloze',
          prompt: 'Fülle die Schlüsselbegriffe zu Neurotransmittern und negativer Rückkopplung aus.',
          text: 'Der wichtigste hemmende Neurotransmitter im Gehirn heißt {{1}}, während {{2}} der wichtigste erregende Botenstoff ist. Produziert die Schilddrüse zu wenig T₃/T₄, steigt das Steuerhormon {{3}} aus der Hypophyse an.',
          gaps: [['GABA'], ['Glutamat'], ['TSH']],
          distractors: ['Insulin', 'Dopamin'],
          hints: ['Bremse = GABA, Gaspedal = Glutamat, Schilddrüsen-Steuerhormon = TSH.'],
          explain: 'Das Gleichgewicht aus Erregung und Hemmung sowie negative Rückkopplung stabilisieren Nerven- und Hormonsystem.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen aus Stufe 4 sind medizinisch korrekt? (Wähle alle richtigen)',
          options: [
            'Im Ruhezustand beträgt das Membranpotenzial eines Neurons rund −70 mV (innen negativ).',
            'Stärkere Reize werden nicht über höhere Aktionspotenziale, sondern über eine höhere Impulsfrequenz codiert.',
            'Bei einer primären Schilddrüsenunterfunktion ist TSH typischerweise erniedrigt.',
            'Das Kleinhirn koordiniert Gleichgewicht und präzise Bewegungsabläufe.',
          ],
          correct: [0, 1, 3],
          hints: ['Prüfe Aussage 3 genau: Wenn T₃/T₄ fehlt, geht TSH hoch oder runter?'],
          explain: 'Bei primärer Hypothyreose fällt die negative Rückkopplung weg — TSH steigt deutlich an!',
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 4: Differenzial-Profil „Herzrasen, Zittern & Unruhe — Stress oder Schilddrüse?“',
      brief: 'Eine 34-jährige Bekannte erzählt dir von seit 6 Wochen anhaltendem Herzklopfen (Ruhepuls 104/min), feinschlägigem Händezittern, starkem Schwitzen, Gewichtsabnahme trotz gutem Appetit und Schlafproblemen. Sie vermutet reinen „Berufsstress“. Erstelle eine strukturierte, laienverständliche medizinische Übersicht (rein edukativ, mit klarem Hinweis auf ärztliche Abklärung!), warum man hier sowohl das vegetative Nervensystem als auch das Hormonsystem prüfen sollte.',
      steps: [
        'Vegetatives Nervensystem & Stressachse: Erkläre in 3–4 Sätzen, wie Sympathikus (Adrenalin/Noradrenalin) und HPA-Achse (Cortisol) Herzklopfen und Unruhe erzeugen können.',
        'Endokrine Differenzialdiagnose: Erkläre, warum genau diese Symptomkombination (v. a. Gewichtsabnahme + Schwitzen + Ruhepuls > 100) dringend an eine **Schilddrüsenüberfunktion (Hyperthyreose)** denken lässt.',
        'Labor-Regelkreis: Nenne die zwei wichtigsten Blutwerte (TSH, fT₃/fT₄) und beschreibe konkret, welche Konstellation bei einer primären Überfunktion zu erwarten ist (mit Begründung über negative Rückkopplung).',
        'Kommunikation & nächster Schritt: Formuliere eine empathische, klare Empfehlung für das Hausarztgespräch (inkl. Warnzeichen wie Brustschmerz/Atemnot → sofort ärztlich abklären).',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Korrekte Einordnung von Sympathikus (Adrenalin) & HPA-Achse (Cortisol) als mögliche Stressursache', points: 3 },
        { criterion: 'Schilddrüsenüberfunktion (Hyperthyreose) als zentrale körperliche Differenzialdiagnose erkannt', points: 2 },
        { criterion: 'TSH niedrig + fT₃/fT₄ hoch korrekt über negative Rückkopplung begründet', points: 3 },
        { criterion: 'Empathische, klare Empfehlung zur ärztlichen Abklärung (kein Selbstdiagnose-Ersatz)', points: 2 },
      ],
      starter: `1. Rolle von Sympathikus & Stressachse:
...

2. Warum an die Schilddrüse gedacht werden muss:
...

3. Erwartete Laborwerte & negative Rückkopplung:
...

4. Empfehlung für das weitere Vorgehen:
...`,
      solution: `1. Rolle von Sympathikus & Stressachse:
Anhaltender Stress aktiviert dauerhaft den Sympathikus (Adrenalin/Noradrenalin → Puls↑, innere Unruhe, Zittern) sowie die HPA-Achse (Hypothalamus CRH → Hypophyse ACTH → Nebennierenrinde Cortisol → gestörter Schlaf-Wach-Rhythmus und erhöhte Wachsamkeit).

2. Warum an die Schilddrüse gedacht werden muss:
Herzrasen in Ruhe, Zittern und Schlafstörungen treten zwar auch bei Stress auf, aber die Kombination mit ungewohnter Hitzeempfindlichkeit, Schwitzen und Gewichtsverlust trotz gutem Appetit weist klassisch auf einen stark erhöhten Grundumsatz durch zu viele Schilddrüsenhormone (Hyperthyreose) hin.

3. Erwartete Laborwerte & negative Rückkopplung:
Ärztlich werden zuerst TSH sowie freies T₃ und T₄ bestimmt. Bei einer primären Schilddrüsenüberfunktion sind fT₃/fT₄ erhöht und der TSH-Wert ist stark erniedrigt (supprimiert), weil die überschüssigen Schilddrüsenhormone per negativer Rückkopplung Hypothalamus und Hypophyse bremsen.

4. Empfehlung für das weitere Vorgehen:
Die Beschwerden sollten zeitnah hausärztlich per Blutabnahme (TSH/fT₄) und EKG abgeklärt werden, statt sie pauschal als „nur Stress“ abzutun. Bei akuten Warnzeichen wie Brustschmerz, starker Atemnot oder Schwindel ist sofortige ärztliche Hilfe bzw. der Notruf 112 erforderlich.`,
    },
  };

  /* ============================================================================
     STUFE 5: IMMUNSYSTEM, INFEKTIONEN & PHARMAKOLOGIE (smed-st5 · smed-l17..20)
     ============================================================================ */

  const s5: Stage = {
    id: 'smed-st5',
    name: 'Stufe 5: Immunsystem, Infektionen & Pharmakologie',
    goal: 'Angeborene und adaptive Immunabwehr, Entzündungszeichen, Impfprinzipien, Bakterien vs. Viren, Antibiotikaresistenzen sowie Pharmakokinetik (LADME, Halbwertszeit) und Pharmakodynamik (Agonist vs. Antagonist) sicher anwenden.',
    sheet: `# Medizin Stufe 5 – Spickzettel: Immunsystem, Infektionen & Pharmakologie

- **Angeborene Abwehr & Entzündung:**
  - **1. Linie (Barrieren):** Intakte Haut & Säureschutzmantel ($\\text{pH} \\approx 5$), Schleimhäute & Flimmerepithel, Magensäure ($\\text{pH} \\approx 1\\text{–}2$), Lysozym in Tränen/Speichel.
  - **2. Linie (Zellen & Proteine):** **Makrophagen** & **neutrophile Granulozyten** (Phagozytose), **NK-Zellen** (beseitigen virusbefallene/entartete Zellen), **Komplementsystem** (markiert Erreger = Opsonierung & bildet Poren zur Lyse).
  - **5 Kardinalsymptome der Entzündung:** **Rubor** (Rötung, Gefäßerweiterung), **Calor** (Überwärmung, Mehrdurchblutung), **Tumor** (Schwellung, Flüssigkeitsaustritt durch erhöhte Gefäßdurchlässigkeit), **Dolor** (Schmerz, Druck & Mediatoren wie Prostaglandine), **Functio laesa** (eingeschränkte Funktion).
  - **Fieber ($\\ge 38{,}0\\,^\\circ\\text{C}$):** Gezielte Sollwert-Erhöhung im Hypothalamus durch Zytokine — bremst viele Erreger und beschleunigt Immunzellen.
- **Adaptive Immunität & Impfungen:**
  - **B-Zellen (humoral):** Reifen zu **Plasmazellen** und produzieren spezifische **Antikörper** (z. B. früh **IgM**, langfristig **IgG**).
  - **T-Zellen (zellulär):** **T-Helferzellen ($\\text{CD4}^+$)** koordinieren B- und Killerzellen; **zytotoxische T-Killerzellen ($\\text{CD8}^+$)** zerstören gezielt infizierte Körperzellen.
  - **Gedächtniszellen:** Sorgen bei Zweitkontakt für eine viel schnellere, stärkere **Sekundärantwort**.
  - **Aktive vs. passive Immunisierung:** Aktiv = eigener Aufbau von Gedächtniszellen durch Antigen (Tot-, Lebend-, Untereinheiten- oder mRNA-Impfstoff; Schutz nach Tagen/Wochen, langfristig). Passiv = fertige Antikörper (sofortiger Schutz, nur Wochen wirksam, kein Gedächtnis).
- **Bakterien, Viren & Antibiotikaresistenz:**
  - **Bakterien:** Eigenständige Zellen (Prokaryoten) mit eigenem Stoffwechsel, 70S-Ribosomen und meist Peptidoglykan-Zellwand → durch **Antibiotika** (z. B. **Penicillin** hemmt Zellwandaufbau) angreifbar.
  - **Viren:** Kein eigener Stoffwechsel, keine Zellwand — kapern Wirtszellen → **Antibiotika wirken NIEMALS gegen Viren!**
  - **Antibiotikaresistenz:** Entsteht durch zufällige Mutationen + **Selektionsdruck** (unnötige oder abgebrochene Antibiotika töten sensible Bakterien, resistente überleben und vermehren sich).
- **Pharmakologie:**
  - **Pharmakokinetik („Was macht der Körper mit dem Wirkstoff?“):** **LADME** — Liberation, Absorption, Distribution, Metabolismus (v. a. Leber, First-Pass-Effekt), Exkretion (v. a. Niere).
  - **Halbwertszeit ($t_{1/2}$):** Zeit, bis die Plasmakonzentration auf 50 % sinkt: $C(t) = C_0 \\cdot 0{,}5^{t / t_{1/2}}$. Nach ca. **4–5 Halbwertszeiten** ist ein Steady State erreicht bzw. der Wirkstoff fast eliminiert.
  - **Pharmakodynamik („Was macht der Wirkstoff mit dem Körper?“):** **Agonist** aktiviert Rezeptor (imitiert körpereigenes Signal); **Antagonist** blockiert Rezeptor ohne Eigenwirkung.`,
    lessons: [
      /* ---------- Lektion 17 ---------- */
      {
        id: 'smed-l17',
        title: 'Angeborene Abwehr & Entzündung',
        goal: 'Äußere Schutzbarrieren, Makrophagen, Komplementsystem, die fünf Kardinalsymptome der Entzündung und die biologische Funktion von Fieber sicher erklären.',
        set: makeSet('smed-l17-set', now, {
          kind: 'general',
          topic: 'Angeborene Abwehr & Entzündung',
          intro: 'Noch bevor ein einziger Antikörper gebildet wird, fängt die angeborene Immunabwehr über 99 % aller täglichen Erreger in Minuten ab — sichtbar oft als lokale Entzündung oder Fieber.',
          style: 'discovery',
          format: 'story',
          mission: {
            title: 'Alarm nach dem Holzsplitter',
            role: 'Immunologie-Beobachter:in',
            setting: 'Bei der Gartenarbeit dringt ein kleiner Holzsplitter in den Finger ein — schon nach zwei Stunden ist die Stelle rot, warm, geschwollen und pocht.',
            goal: 'Verfolge die sofortigen Verteidigungslinien der angeborenen Abwehr und entschlüssle die fünf klassischen Entzündungszeichen.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Ist eine Rötung und Schwellung um eine kleine Wunde ein Fehler des Körpers?',
            text: 'Wenn Bakterien durch einen kleinen Schnitt in die Haut gelangen, weiten sich die umliegenden Blutgefäße, Flüssigkeit tritt ins Gewebe aus und die Haut wird rot und warm. Warum macht der Körper das?',
            analogy: 'Wie wenn bei einem Brand alle Zufahrtsstraßen breit geöffnet werden, damit Feuerwehrwagen und Löschwasser in Minuten vor Ort sind.',
            check: {
              type: 'choice',
              q: 'Was ist der eigentliche Sinn dieser lokalen Gefäßerweiterung und Schwellung?',
              options: [
                'Sie bringt Abwehrzellen (v. a. Neutrophile und Makrophagen) sowie Abwehrproteine blitzschnell an den Infektionsort',
                'Sie zeigt, dass das Immunsystem vollständig versagt hat',
                'Sie dient allein dazu, den Körper auszukühlen',
              ],
              correct: 0,
              why: 'Genau! Eine akute Entzündung ist keine Fehlfunktion, sondern eine gezielte, hochwirksame Rettungs- und Aufräumaktion des Körpers.',
            },
          },
          glossary: [
            { term: 'Phagozytose', def: '„Zellfressen“: Makrophagen und neutrophile Granulozyten umschließen, verdauen und vernichten eingedrungene Erreger.' },
            { term: 'Komplementsystem', def: 'Kaskade aus über 30 Blutplasmaproteinen, die Erreger markiert (Opsonierung), Entzündung verstärkt und Löcher in Bakterienmembranen stanzt.' },
            { term: 'Kardinalsymptome', def: 'Die fünf klassischen Zeichen einer Entzündung: Rubor (Rötung), Calor (Wärme), Tumor (Schwellung), Dolor (Schmerz) und Functio laesa (Funktionsverlust).' },
            { term: 'Zytokine', def: 'Signalproteine von Immunzellen (z. B. Interleukin-1, TNF-α), die weitere Abwehrzellen anlocken und im Hypothalamus Fieber auslösen können.' },
            { term: 'Pyrogene', def: 'Fieberauslösende Stoffe (von Erregern oder eigenen Immunzellen), die den Temperatur-Sollwert im Hypothalamus nach oben verstellen.' },
          ],
          bites: [
            {
              title: 'Die erste Mauer: Haut, Schleimhäute & chemische Barrieren',
              text: 'Unsere wirksamste Abwehr arbeitet rund um die Uhr, ohne dass wir es merken:\n- Die intakte **Haut** bildet eine mechanische Hornbarriere; ihr leicht saurer **Säureschutzmantel** ($\\text{pH} \\approx 4{,}5\\text{–}5{,}5$) und nützliche Hautbakterien (Mikrobiom) erschweren fremden Keimen das Wachstum.\n- In den Atemwegen fängt klebriger **Schleim** Staub und Keime ab, während feine **Flimmerhärchen (Zilien)** ihn ständig Richtung Rachen abtransportieren (mukoziliäre Clearance).\n- Im Magen vernichtet extrem saure **Magensäure** ($\\text{pH} \\approx 1\\text{–}2$) die meisten verschluckten Keime; in Tränen und Speichel spaltet das Enzym **Lysozym** gezielt Bakterienzellwände.',
              analogy: 'Wie Burgmauer, Wassergraben und Zugbrücke zusammen: Wer gar nicht erst hineinkommt, muss drinnen nicht bekämpft werden.',
              takeaway: 'Haut, Säureschutzmantel, Flimmerepithel, Lysozym und Magensäure stoppen den Großteil aller Erreger bereits vor dem Eintritt in den Körper.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welche Aufgabe übernimmt das Flimmerepithel (Zilien + Schleim) in Luftröhre und Bronchien?',
                options: [
                  'Es produziert rote Blutkörperchen',
                  'Es fängt eingeatmete Partikel und Keime im Schleim ab und befördert sie aus den Atemwegen hinaus',
                  'Es neutralisiert die Magensäure im Magen',
                ],
                correct: 1,
                why: 'Genau! Durch Rauchen werden diese feinen Flimmerhärchen gelähmt oder zerstört — deshalb sind Raucher anfälliger für Atemwegsinfekte.',
              },
            },
            {
              title: 'Sofort-Einsatztruppe: Makrophagen, Neutrophile & Komplementsystem',
              text: 'Durchbricht ein Erreger die äußere Barriere, reagiert die **angeborene (unspezifische) Abwehr** binnen Minuten anhand typischer Erreger-Muster (PAMPs):\n- **Makrophagen** („Riesenfresszellen“) patrouillieren im Gewebe, fressen Eindringlinge (**Phagozytose**) und senden Alarm-Botenstoffe (**Zytokine**) aus.\n- **Neutrophile Granulozyten** sind die zahlreichste schnelle Eingreiftruppe im Blut — sie wandern massenhaft ins entzündete Gewebe ein (tote Neutrophile + Gewebereste bilden Eiter).\n- Das **Komplementsystem** (Plasmaproteine aus der Leber) heftet sich wie Leuchtbojen an Bakterien (**Opsonierung** → Fresszellen packen sie viel leichter) und bohrt als Membranangriffskomplex direkt Poren in Erregerwände.\n- **Natürliche Killerzellen (NK-Zellen)** erkennen und zerstören virusbefallene oder veränderte eigene Zellen.',
              analogy: 'Makrophagen sind die Wachposten vor Ort, Neutrophile die rasch eintreffende Feuerwehr und das Komplementsystem die Markierungsspraydose, die Eindringlinge für alle sichtbar macht.',
              takeaway: 'Die angeborene Abwehr reagiert sofort (Minuten) über Phagozyten, NK-Zellen und Komplementsystem — schnell, aber ohne spezifisches Langzeitgedächtnis.',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Das Komplementsystem besteht aus löslichen Eiweißen im Blutplasma, die Erreger für Fresszellen markieren (Opsonierung) und direkt zerstören können.',
                answer: true,
                why: 'Richtig! Es bildet die wichtigste humorale (zellfreie) Säule der angeborenen Sofortabwehr.',
              },
            },
            {
              title: 'Die 5 Kardinalsymptome der Entzündung & die Rolle von Fieber',
              text: 'Jede klassische Entzündung zeigt bis zu fünf **Kardinalsymptome** (seit der Antike bekannt, von Galen/Virchow geprägt):\n1. **Rubor (Rötung)** & 2. **Calor (Überwärmung):** Botenstoffe wie **Histamin** und **Prostaglandine** erweitern die Blutgefäße (Vasodilatation) → deutlich mehr warmes Blut strömt ein.\n3. **Tumor (Schwellung):** Die Gefäßwände werden durchlässiger, sodass Blutplasma mit Abwehrproteinen ins Gewebe austritt (Ödem).\n4. **Dolor (Schmerz):** Gewebedruck und Schmerzmediatoren (z. B. Prostaglandine, Bradykinin) reizen Nervenenden — ein Schutzsignal zur Schonung.\n5. **Functio laesa (eingeschränkte Funktion):** Durch Schwellung und Schmerz wird das betroffene Gelenk oder Organ automatisch geschont.\nGelangen Entzündungsbotenstoffe (endogene Pyrogene wie IL-1) bis zum **Hypothalamus**, verstellt dieser den Temperatur-Sollwert nach oben → **Fieber** (ab ca. $38{,}0\\,^\\circ\\text{C}$). Schüttelfrost entsteht, weil der Körper die neue Zieltemperatur aktiv erzeugt!',
              contrast: {
                myth: '„Fieber ist eine gefährliche Überhitzung, weil der Körper die Temperatur nicht mehr regeln kann — man muss es ab 38,1 °C sofort wegdrücken.“',
                reality: 'Fieber ist eine **kontrollierte Sollwert-Anhebung** im Hypothalamus: Viele Erreger vermehren sich schlechter, während Immunzellen schneller arbeiten. (Ausnahme: sehr hohes Fieber, Kreislaufbelastung, Säuglinge oder Warnzeichen gehören selbstverständlich ärztlich abgeklärt!)',
                why: 'Ganz anders beim **Hitzschlag**: Dort versagt tatsächlich die Kühlung — der Sollwert ist normal, die Temperatur steigt unkontrolliert.',
              },
              takeaway: 'Rubor, Calor, Tumor, Dolor, Functio laesa spiegeln Mehrdurchblutung, Gefäßdurchlässigkeit und Schonung wider; Fieber ist ein gezielt erhöhter Sollwert.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Warum friert ein Mensch mit Schüttelfrost zu Beginn eines Fieberanstiegs, obwohl die Haut schon 38,5 °C warm ist?',
                options: [
                  'Weil der Hypothalamus den Sollwert z. B. auf 39,5 °C hochgestellt hat — der Körper empfindet 38,5 °C als „zu kalt“ und erzeugt durch Muskelzittern Wärme',
                  'Weil die Blutgefäße im ganzen Körper plötzlich komplett vereisen',
                  'Weil das Fieber bereits wieder sinkt',
                ],
                correct: 0,
                why: 'Genau! Erst wenn der Sollwert später wieder sinkt (Fieberabfall), weiten sich die Hautgefäße und man beginnt stark zu schwitzen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier Verteidigungslinien der angeborenen (unspezifischen) Immunabwehr.',
              diagram: innateDefenseLayers,
            },
            {
              caption: 'Die fünf klassischen Kardinalsymptome einer Entzündung und ihr biologischer Mechanismus.',
              diagram: {
                type: 'table',
                title: 'Die 5 Kardinalsymptome der Entzündung',
                headers: ['Fachbegriff', 'Deutsch', 'Biologische Ursache'],
                rows: [
                  ['Rubor', 'Rötung', 'Gefäßerweiterung & Mehrdurchblutung'],
                  ['Calor', 'Überwärmung', 'Vermehrter Zustrom von warmem Blut'],
                  ['Tumor', 'Schwellung', 'Flüssigkeitsaustritt (Ödem) ins Gewebe'],
                  ['Dolor', 'Schmerz', 'Druck & Reizung durch Mediatoren'],
                  ['Functio laesa', 'Funktionsverlust', 'Schutz-Schonung durch Schmerz & Ödem'],
                ],
              },
            },
            {
              caption: 'Ablauf einer lokalen akuten Entzündung — von der Barriereverletzung bis zur Heilung.',
              diagram: {
                type: 'flow',
                title: 'Ablauf einer akuten Entzündungsreaktion',
                steps: [
                  'Erreger dringt durch Hautverletzung ein',
                  'Mastzellen & Makrophagen senden Histamin/Zytokine',
                  'Gefäße weiten sich & werden durchlässiger',
                  'Neutrophile & Komplement beseitigen Keime',
                  'Entzündung klingt ab & Gewebe repariert sich',
                ],
                highlight: 'Neutrophile & Komplement beseitigen Keime',
              },
            },
          ],
          example: {
            problem: 'Nach einem Insektenstich am Unterarm wird die Haut binnen 30 Minuten rot, heiß, deutlich geschwollen und juckt/schmerzt. Ordne jedes Symptom seinem physiologischen Schritt zu.',
            steps: [
              'Auslöser erkennen: Mastzellen in der Haut schütten nach dem Stich blitzschnell **Histamin** aus.',
              'Rötung (**Rubor**) und Wärme (**Calor**) erklären: Histamin erweitert die kleinen Arteriolen — mehr warmes Blut fließt in das Hautareal.',
              'Schwellung (**Tumor**) erklären: Histamin macht die Kapillarwände vorübergehend durchlässiger → Blutplasma tritt in den Gewebespalt aus (Quaddel/Ödem).',
              'Schmerz/Juckreiz (**Dolor**) erklären: Der steigende Gewebedruck und Entzündungsmediatoren reizen lokale sensible Nervenfasern.',
            ],
            answer: 'Histamin erzeugt über Gefäßerweiterung (Rubor/Calor), Gefäßpermeabilität (Tumor) und Nervenreizung (Dolor) das klassische Bild einer akuten lokalen Entzündung.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum hilft ein lokales Kühlen (z. B. kaltes Tuch) nach einem harmlosen Stich rasch gegen Schwellung und Pochen?',
              options: [
                'Kälte verengt die oberflächlichen Blutgefäße etwas und dämpft sowohl den Flüssigkeitsaustritt als auch die Schmerzleitung',
                'Kälte tötet alle eigenen Makrophagen ab',
              ],
              correct: 0,
              explain: 'Genau! Kälte bewirkt eine lokale Gefäßverengung (Vasokonstriktion) und verlangsamt die Nervenleitung der Schmerzfasern.',
            },
            whatIf: {
              question: 'Wann ist ein Insektenstich KEINE harmlose Lokalreaktion mehr, sondern ein lebensbedrohlicher Notfall?',
              answer: 'Bei systemischen Zeichen einer **Anaphylaxie** (Atemnot, pfeifende Atmung, Zungenschwellung, Schwindel/Kreislaufabfall, Nesselsucht am ganzen Körper) → sofort 112 und Adrenalin-Autoinjektor!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jeden Bestandteil der richtigen Säule der angeborenen Abwehr zu.',
              groups: ['Äußere Barriere', 'Zelluläre Abwehr', 'Entzündungs- / Humorale Reaktion'],
              items: [
                { text: 'Säureschutzmantel der Haut und Magensäure (pH 1–2)', group: 0 },
                { text: 'Makrophagen und neutrophile Granulozyten (Phagozytose)', group: 1 },
                { text: 'Komplementsystem (Opsonierung und Porenbildung)', group: 2 },
                { text: 'Flimmerepithel und Schleimschicht der Atemwege', group: 0 },
                { text: 'Natürliche Killerzellen (NK-Zellen)', group: 1 },
                { text: 'Histamin-vermittelte Gefäßerweiterung und Sollwert-Anhebung (Fieber)', group: 2 },
              ],
              hints: ['Mechanisch/chemisch außen = Barriere; lebende Abwehrzellen = Zellulär; lösliche Proteine/Botenstoffe = Humoral/Entzündung.'],
              explain: 'Alle drei Säulen der angeborenen Abwehr arbeiten zeitlich perfekt gestaffelt zusammen.',
            },
            {
              type: 'connect',
              afterBite: 2,
              prompt: 'Verbinde die lateinischen Kardinalsymptome der Entzündung mit ihrer jeweiligen Hauptursache.',
              nodes: [
                { id: 'rubor', label: 'Rubor & Calor', role: 'Symptom' },
                { id: 'tumor', label: 'Tumor (Schwellung)', role: 'Symptom' },
                { id: 'dolor', label: 'Dolor (Schmerz)', role: 'Symptom' },
                { id: 'functio', label: 'Functio laesa', role: 'Symptom' },
                { id: 'durchblutung', label: 'Gefäßerweiterung & Mehrdurchblutung', role: 'Ursache' },
                { id: 'oedem', label: 'Erhöhte Gefäßdurchlässigkeit (Ödem)', role: 'Ursache' },
                { id: 'nerven', label: 'Reizung von Nerven durch Druck & Mediatoren', role: 'Ursache' },
                { id: 'schonung', label: 'Eingeschränkte Beweglichkeit / Schonung', role: 'Ursache' },
              ],
              edgeKinds: [{ id: 'entsteht', label: 'entsteht durch', tone: 'amber' }],
              expected: [
                { from: 'rubor', to: 'durchblutung', kind: 'entsteht' },
                { from: 'tumor', to: 'oedem', kind: 'entsteht' },
                { from: 'dolor', to: 'nerven', kind: 'entsteht' },
                { from: 'functio', to: 'schonung', kind: 'entsteht' },
              ],
              hints: ['Rötung/Wärme = mehr Blut; Tumor = Plasma-Austritt; Dolor = Nervenreizung; Functio laesa = Funktionsverlust.'],
              explain: 'Wer die fünf Kardinalsymptome kennt, versteht sofort, was im entzündeten Gewebe mikroskopisch abläuft.',
            },
            makeLabelTask(
              'Beschrifte die vier Verteidigungslinien der angeborenen Abwehr.',
              innateDefenseLayers,
              [0, 1, 2, 3],
              ['Von den äußeren Barrieren über Fresszellen und Komplementsystem bis zu NK-Zellen & Fieber.'],
              'Die gestaffelte Abwehr fängt Erreger bereits ab, lange bevor die adaptive Immunantwort hochläuft.',
            ),
            {
              type: 'estimate',
              afterBite: 2,
              prompt: 'Ab welcher Körperkerntemperatur (in °C) spricht man bei Erwachsenen medizinisch von Fieber?',
              min: 35,
              max: 42,
              step: 0.5,
              unit: '°C',
              answer: 38,
              tolerance: 0.5,
              hints: ['Normale Kerntemperatur liegt bei ca. 36,5–37,4 °C; leicht darüber liegt erhöhte Temperatur, dann beginnt Fieber.'],
              explain: 'Ab 38,0 °C (teils 38,0–38,5 °C je nach Messort) spricht man klinisch von Fieber; 37,5–37,9 °C gelten als erhöhte Temperatur.',
            },
            {
              type: 'spotError',
              prompt: 'Boss-Check Entzündung & Fieber: Finde die medizinisch falsche Aussage in dieser Erklärung.',
              steps: [
                'Bei einer lokalen Infektion schütten Immunzellen Zytokine wie Interleukin-1 aus.',
                'Diese Botenstoffe signalisieren dem Hypothalamus, den Sollwert der Körpertemperatur anzuheben.',
                'Fieber bedeutet, dass das Thermoregulationszentrum im Gehirn ausgefallen ist und der Körper unkontrolliert überhitzt.',
                'Bei moderatem Fieber arbeiten viele Immunprozesse effizienter, während sich manche Erreger langsamer teilen.',
              ],
              errorIndex: 2,
              fixes: [
                'Fieber ist eine aktiv geregelte Sollwert-Anhebung im Hypothalamus — ein Ausfall der Temperaturregelung liegt dagegen beim Hitzschlag (Hyperthermie) vor.',
                'Interleukin-1 wird ausschließlich in der Haut produziert.',
                'Fieber senkt die Aktivität aller Immunzellen auf Null.',
              ],
              correctFix: 0,
              hints: ['Unterscheide geregeltes Fieber (Sollwert hoch) von unkontrollierter Hyperthermie (Hitzschlag)!'],
              explain: 'Genau diese Unterscheidung ist klinisch zentral: Fieber ist reguliert, Hyperthermie/Hitzschlag ist ein Versagen der Wärmeabgabe.',
            },
          ],
        }),
      },

      /* ---------- Lektion 18 ---------- */
      {
        id: 'smed-l18',
        title: 'Adaptive Immunität & Impfungen',
        goal: 'B-Zellen (Antikörper), T-Helfer- und T-Killerzellen sowie Gedächtniszellen sicher unterscheiden und aktive vs. passive Immunisierung sowie mRNA- und Totimpfstoffe fundiert erklären.',
        set: makeSet('smed-l18-set', now, {
          kind: 'general',
          topic: 'Adaptive Immunität & Impfungen',
          intro: 'Während die angeborene Abwehr den ersten Ansturm bremst, entwickelt das adaptive Immunsystem maßgeschneiderte Spezialwaffen — und merkt sich jeden Gegner oft ein Leben lang.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Spezialeinheit Immunsystem & Impfberatung',
            role: 'Impf- und Immunologie-Berater:in',
            setting: 'Nach einer tiefen Gartenverletzung ohne bekannten Tetanus-Schutz fragt ein Patient: „Warum bekomme ich heute gleich zwei Spritzen in verschiedene Arme?“',
            goal: 'Erkläre humorale und zelluläre Immunität, Gedächtniszellen und den genauen Unterschied zwischen aktiver, passiver, Tot- und mRNA-Impfung.',
          },
          glossary: [
            { term: 'Antigen', def: 'Spezifische Oberflächenstruktur eines Erregers (z. B. ein Virusprotein), die eine gezielte adaptive Immunantwort auslöst.' },
            { term: 'Antikörper (Immunglobuline)', def: 'Y-förmige Proteine aus B-Zellen/Plasmazellen, die Erreger gezielt neutralisieren und für Fresszellen markieren (v. a. IgM früh, IgG langfristig).' },
            { term: 'T-Helferzelle (CD4⁺)', def: '„Dirigentin“ des adaptiven Immunsystems: aktiviert passende B-Zellen und T-Killerzellen über Zytokine.' },
            { term: 'T-Killerzelle (CD8⁺)', def: 'Zytotoxische T-Zelle, die bereits von Viren befallene Körperzellen erkennt und kontrolliert abtötet (Apoptose).' },
            { term: 'Aktive vs. passive Impfung', def: 'Aktiv trainiert das eigene Immunsystem inklusive Gedächtniszellen; passiv gibt fertige Antikörper für sofortigen, aber kurzen Schutz.' },
          ],
          bites: [
            {
              title: 'Maßarbeit: B-Zellen, Antikörper & T-Zellen',
              text: 'Schafft die angeborene Abwehr einen Erreger nicht allein, präsentieren dendritische Zellen und Makrophagen kleine Bruchstücke des Erregers (**Antigene**) in den **Lymphknoten** der **adaptiven (erworbenen) Abwehr**. Sie besitzt zwei hochspezialisierte Arme:\n- **Humorale Abwehr (B-Lymphozyten):** Passende B-Zellen vermehren sich und reifen zu **Plasmazellen**, die tausende maßgeschneiderte **Antikörper** pro Sekunde produzieren. Antikörper binden freie Viren/Bakterien im Blut, **neutralisieren** sie (blockieren das Andocken an Zellen) und markieren sie für Fresszellen. Zuerst steigt **IgM** (Frühantwort), danach das langlebige, hochpräzise **IgG**.\n- **Zelluläre Abwehr (T-Lymphozyten):** **T-Helferzellen ($\\text{CD4}^+$)** koordinieren als Kommandozentrale sowohl B-Zellen als auch **zytotoxische T-Killerzellen ($\\text{CD8}^+$)**. T-Killerzellen spüren Zellen auf, in denen sich Viren verstecken, und leiten deren programmierten Zelltod ein.',
              analogy: 'Antikörper sind ferngesteuerte Klemmen gegen Eindringlinge auf offener Straße; T-Killerzellen sind das Spezialkommando für bereits besetzte Gebäude (infizierte Körperzellen).',
              takeaway: 'B-Zellen/Antikörper bekämpfen freie Erreger (humoral); T-Killerzellen eliminieren infizierte Körperzellen (zellulär); T-Helferzellen steuern beide.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum reichen Antikörper allein bei einer Virusinfektion oft nicht aus, sodass zusätzlich zytotoxische T-Killerzellen (CD8⁺) gebraucht werden?',
                options: [
                  'Weil Antikörper nur gegen Bakterien und nie gegen Viren wirken',
                  'Weil Antikörper freie Viren außerhalb von Zellen abfangen, aber Viren im Inneren bereits infizierter Körperzellen nur durch T-Killerzellen beseitigt werden können',
                  'Weil B-Zellen keine Proteine herstellen können',
                ],
                correct: 1,
                why: 'Genau! Sobald ein Virus in einer Körperzelle sitzt, kommt der Antikörper nicht mehr hinein — hier greift die T-Killerzelle ein.',
              },
            },
            {
              title: 'Immunologisches Gedächtnis: Primär- vs. Sekundärantwort',
              text: 'Beim **Erstkontakt** mit einem neuen Erreger braucht das adaptive Immunsystem etwa **7 bis 14 Tage**, bis genug passende B- und T-Zellen ausgewählt und hochgefahren sind (**Primärantwort**). In dieser Lücke können wir spürbar erkranken. Doch ein Teil der aktivierten B- und T-Zellen überlebt als langlebige **Gedächtniszellen** in Lymphknoten und Knochenmark. Trifft derselbe Erreger Jahre später erneut ein (**Sekundärantwort**), erkennen ihn die Gedächtniszellen sofort: Binnen **1 bis 3 Tagen** schießt der **IgG-Antikörperspiegel** steil nach oben — oft so schnell, dass der Erreger besiegt ist, bevor überhaupt Symptome entstehen!',
              analogy: 'Wie ein Fahndungsfoto im Archiv: Beim ersten Einbruch muss die Polizei erst wochenlang ermitteln; beim zweiten Versuch wird der Täter schon an der Tür erkannt und gestoppt.',
              takeaway: 'Gedächtniszellen machen die Sekundärantwort dramatisch schneller, stärker und gezielter — das ist die biologische Basis jeder aktiven Impfung.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Bei der Sekundärantwort bilden Gedächtniszellen viel schneller und in deutlich größerer Menge IgG-Antikörper als beim Erstkontakt.',
                answer: true,
                why: 'Exakt! Genau diesen Vorsprung von 1–3 Tagen statt 1–2 Wochen nutzt das Impfprinzip.',
              },
            },
            {
              title: 'Impfungen verstehen: Aktiv vs. passiv, Tot-, Lebend- & mRNA-Impfstoffe',
              text: 'Impfungen trainieren den Schutz **ohne** das Risiko einer schweren natürlichen Erkrankung:\n- **Aktive Immunisierung:** Dem Körper werden harmlose Erregerbestandteile oder Baupläne gezeigt → er bildet **selbst** Antikörper und **Gedächtniszellen** (Schutz ab ca. 1–2 Wochen, hält Jahre bis lebenslang). Formen: **Totimpfstoffe** (abgetötete Erreger oder einzelne Proteine, z. B. Tetanus, FSME, Hepatitis B), **Lebendimpfstoffe** (stark abgeschwächte, nicht krankmachende Viren, z. B. Masern-Mumps-Röteln) und **mRNA-Impfstoffe** (liefern eine kurzlebige Boten-RNA-Bauanleitung für ein einzelnes Oberflächenprotein — die Ribosomen im Zellplasma bauen das Antigen kurz nach, die mRNA wird binnen Tagen abgebaut).\n- **Passive Immunisierung:** Es werden **fertige Antikörper** (Immunglobuline) gespritzt → schützt **sofort**, baut aber **keine** eigenen Gedächtniszellen auf und verliert nach einigen Wochen seine Wirkung (z. B. Notfallschutz bei fehlender Tetanus- oder Tollwut-Impfung).',
              contrast: {
                myth: '„mRNA-Impfstoffe dringen in den Zellkern ein und verändern dauerhaft unsere menschliche DNA.“',
                reality: 'Falsch! Die mRNA bleibt im **Zytoplasma** an den Ribosomen, gelangt gar nicht in den Zellkern und kann beim Menschen nicht in DNA eingebaut werden — sie wird nach kurzer Zeit von Zelleigen-Enzymen vollständig abgebaut.',
                why: 'Im Zellbiologie-Bauplan gilt: DNA liegt geschützt im Zellkern, mRNA ist ein kurzlebiger Einweg-Arbeitszettel im Zellplasma.',
              },
              takeaway: 'Aktiv = eigener Langzeitschutz mit Gedächtniszellen; passiv = sofortiger Kurzzeitschutz durch fertige Antikörper; mRNA bleibt im Zytoplasma.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Wann ist in der Medizin eine **passive Immunisierung** (fertige Antikörper) unverzichtbar?',
                options: [
                  'Wenn jemand bereits mit einem gefährlichen Erreger/Gift (z. B. Tetanus, Tollwut) in Kontakt kam und **sofortigen** Schutz braucht, ohne 14 Tage warten zu können',
                  'Wenn man einen lebenslangen Schutz über 30 Jahre aufbauen will',
                  'Bei jeder harmlosen Erkältung im Winter',
                ],
                correct: 0,
                why: 'Genau! In akuten Notfällen zählt jede Stunde — oft wird passiv (Sofortschutz) direkt mit aktiv (Langzeitschutz) als **Simultanimpfung** kombiniert.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die zwei kooperierenden Arme des adaptiven Immunsystems: B-Zellen (humoral) und T-Zellen (zellulär).',
              diagram: {
                type: 'compare',
                title: 'Humorale vs. zelluläre adaptive Abwehr',
                columns: [
                  {
                    title: 'Humoral (B-Zellen)',
                    items: [
                      'Reifen zu Plasmazellen',
                      'Bilden lösliche Antikörper (IgM, IgG)',
                      'Neutralisieren freie Viren & Toxine',
                      'Markieren Erreger für Phagozytose',
                    ],
                  },
                  {
                    title: 'Zellulär (T-Zellen)',
                    items: [
                      'T-Helferzellen (CD4⁺) koordinieren Abwehr',
                      'T-Killerzellen (CD8⁺) zerstören befallene Zellen',
                      'Erkennen Antigene auf Körperzellen',
                      'Bilden ebenfalls T-Gedächtniszellen',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Typischer Verlauf der Antikörper-Konzentration: Nach Erstkontakt langsamer Aufbau, nach Zweitkontakt steiler Schutz-Anstieg.',
              diagram: {
                type: 'axes',
                title: 'Antikörper-Titer nach Impfung & Zweitkontakt',
                x: 'Zeit (Tage / Wochen)',
                y: 'Antikörper-Konzentration (IgG)',
                shape: 'steigend',
                label: 'Schnelle Sekundärantwort',
                marks: [
                  { at: 0.2, label: '1. Kontakt (7–14 d)' },
                  { at: 0.55, label: 'Gedächtniszellen' },
                  { at: 0.85, label: '2. Kontakt (1–3 d!)' },
                ],
              },
            },
            {
              caption: 'Aktive und passive Immunisierung im direkten Praxisvergleich.',
              diagram: {
                type: 'compare',
                title: 'Aktive vs. passive Immunisierung',
                columns: [
                  {
                    title: 'Aktive Immunisierung',
                    items: [
                      'Enthält Antigen oder mRNA-Bauplan',
                      'Körper bildet eigene Antikörper',
                      'Schutz tritt nach ca. 1–2 Wochen ein',
                      'Bildet Gedächtniszellen (Jahre Schutz)',
                    ],
                  },
                  {
                    title: 'Passive Immunisierung',
                    items: [
                      'Enthält fertige Antikörper',
                      'Keine eigene Immunarbeit nötig',
                      'Schutz wirkt sofort (Minuten/Stunden)',
                      'Kein Gedächtnis (Schutz nur Wochen)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein 45-jähriger Mann tritt im Garten in einen verschmutzten Nagel. Seine letzte Tetanus-Impfung war vor über 20 Jahren (Impfschutz abgelaufen). Die Notaufnahme gibt ihm eine **Simultanimpfung** in beide Oberarme. Warum braucht er beide Spritzen?',
            steps: [
              'Gefahr einschätzen: Tetanus-Bakterien (*Clostridium tetani*) aus der Erde können in der Wunde ein hochgefährliches Nervengift bilden — eine aktive Impfung allein käme mit 7–14 Tagen Aufbauzeit zu spät.',
              'Spritze 1 (Passiv, rechter Arm): Fertige **Tetanus-Immunglobuline** (Antikörper) neutralisieren eventuell entstehendes Toxin **sofort**.',
              'Spritze 2 (Aktiv, linker Arm): Der **Tetanus-Totimpfstoff** (Toxoid) weckt das eigene Immunsystem auf, sodass wieder langlebige **Gedächtniszellen** entstehen.',
              'Warum zwei verschiedene Arme? Damit die fertigen Antikörper der passiven Impfung das Antigen der aktiven Impfung nicht gleich an der Einstichstelle wegfangen!',
            ],
            answer: 'Passiv schützt sofort in den ersten kritischen Tagen, aktiv baut den dauerhaften eigenen Schutz über Gedächtniszellen wieder auf.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum reicht eine einmalige passive Impfung ohne aktive Komponente nicht für die nächsten 10 Jahre?',
              options: [
                'Weil die zugeführten Antikörper innerhalb weniger Wochen abgebaut werden und keine eigenen Gedächtniszellen entstehen',
                'Weil passive Antikörper erst nach 3 Monaten zu wirken beginnen',
              ],
              correct: 0,
              explain: 'Genau! Nur die aktive Immunisierung erzeugt langlebige Gedächtniszellen.',
            },
            whatIf: {
              question: 'Was wäre bei einem Menschen, der vor 3 Jahren eine vollständige Tetanus-Auffrischung hatte?',
              answer: 'Er besitzt bereits reichlich aktive Gedächtniszellen — die Sekundärantwort schützt zuverlässig, eine passive Notfallspritze ist nicht nötig.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 0,
              prompt: 'Bringe die Schritte einer spezifischen adaptiven Immunantwort in die richtige zeitliche Reihenfolge.',
              items: [
                'Dendritische Zelle nimmt Erreger auf und präsentiert Antigen im Lymphknoten',
                'Passende T-Helferzelle (CD4⁺) erkennt das Antigen und wird aktiviert',
                'T-Helferzelle stimuliert spezifische B-Zellen und T-Killerzellen',
                'Plasmazellen schütten maßgeschneiderte Antikörper (IgM/IgG) aus',
                'Nach der Abwehr bleiben langlebige Gedächtniszellen für künftige Kontakte zurück',
              ],
              hints: ['Präsentation → T-Helferzelle → B-/Killerzellen → Antikörper → Gedächtniszellen.'],
              explain: 'Diese fein orchestrierte Kaskade erklärt, warum die Erstantwort 1–2 Wochen dauert, die Zweitantwort aber blitzschnell anläuft.',
            },
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Eigenschaft der aktiven oder der passiven Immunisierung zu.',
              groups: ['Aktive Immunisierung', 'Passive Immunisierung'],
              items: [
                { text: 'Wirkt sofort nach der Injektion (z. B. Notfallschutz bei Tollwutverdacht)', group: 1 },
                { text: 'Regt B- und T-Zellen zur Bildung eigener Gedächtniszellen an', group: 0 },
                { text: 'Verabreicht werden fertige Antikörper (Immunglobuline)', group: 1 },
                { text: 'Beispiele sind Totimpfstoffe, Lebendimpfstoffe und mRNA-Impfstoffe', group: 0 },
                { text: 'Schutz hält nur wenige Wochen an, bis die Fremd-Antikörper abgebaut sind', group: 1 },
                { text: 'Voller Schutz entsteht erst nach etwa 1–2 Wochen, hält aber oft Jahre', group: 0 },
              ],
              hints: ['Sofort & kurz = passiv; eigenes Training & Gedächtnis = aktiv.'],
              explain: 'Beide Verfahren haben klare medizinische Einsatzgebiete — aktiv für Vorsorge, passiv für akute Notfälle.',
            },
            {
              type: 'cloze',
              afterBite: 1,
              prompt: 'Vervollständige den Überblick über die Zellen der adaptiven Immunabwehr.',
              text: 'Spezialisierte {{1}} produzieren als Plasmazellen lösliche {{2}}, die freie Erreger neutralisieren. Bereits von Viren infizierte Körperzellen werden dagegen von zytotoxischen {{3}} erkannt und abgetötet. Langlebige {{4}} ermöglichen eine rasche Sekundärantwort.',
              gaps: [
                ['B-Zellen', 'B-Lymphozyten'],
                ['Antikörper', 'Immunglobuline'],
                ['T-Killerzellen', 'CD8-Zellen', 'zytotoxischen T-Zellen'],
                ['Gedächtniszellen'],
              ],
              distractors: ['Erythrozyten', 'Thrombozyten'],
              hints: ['Humoral = B-Zellen & Antikörper; infizierte Zellen = T-Killerzellen; Langzeitschutz = Gedächtniszellen.'],
              explain: 'Durch die Arbeitsteilung von B-Zellen, T-Helfern, T-Killern und Gedächtniszellen schützt uns das adaptive Immunsystem umfassend.',
            },
            {
              type: 'spotError',
              afterBite: 2,
              prompt: 'Finde den biologischen Fehler in dieser Behauptung über mRNA-Impfstoffe.',
              steps: [
                'Ein mRNA-Impfstoff enthält die genetische Bauanleitung für ein harmloses Oberflächenprotein eines Erregers.',
                'Die mRNA gelangt in lipidumhüllten Tröpfchen in Muskel- und Immunzellen an der Einstichstelle.',
                'Dort wandert die mRNA in den Zellkern und baut sich dauerhaft in die menschliche DNA ein.',
                'Ribosomen im Zytoplasma lesen die mRNA kurzzeitig ab und stellen das Antigen her, das eine aktive Immunantwort auslöst.',
              ],
              errorIndex: 2,
              fixes: [
                'Die mRNA bleibt ausschließlich im Zytoplasma, betritt den Zellkern nicht, verändert die DNA nicht und wird nach wenigen Tagen abgebaut.',
                'Ribosomen können gar keine Proteine herstellen.',
                'mRNA-Impfstoffe sind eigentlich passive Immunisierungen ohne Gedächtniszellen.',
              ],
              correctFix: 0,
              hints: ['Wo sitzen die Ribosomen, die mRNA ablesen — im Zellkern oder im Zytoplasma?'],
              explain: 'mRNA ist ein kurzlebiger Bote im Zytoplasma — sie gelangt nicht in den Zellkern und kann das menschliche Erbgut nicht verändern.',
            },
            {
              type: 'multi',
              prompt: 'Boss-Check Impfungen & Adaptive Abwehr: Welche Aussagen treffen zu? (Wähle alle richtigen)',
              options: [
                'T-Helferzellen (CD4⁺) koordinieren sowohl B-Zellen als auch T-Killerzellen.',
                'Bei einer Sekundärantwort steigt der IgG-Antikörperspiegel deutlich schneller und höher an als bei der Primärantwort.',
                'Totimpfstoffe enthalten lebende, vermehrungsfähige Krankheitserreger.',
                'Herdenimmunität entsteht, wenn genügend Menschen immun sind, sodass Infektionsketten abreißen und auch nicht impfbare Personen mitgeschützt werden.',
              ],
              correct: [0, 1, 3],
              hints: ['Prüfe Aussage 3: Was steckt schon im Wort „Totimpfstoff“?'],
              explain: 'Totimpfstoffe enthalten abgetötete Erreger oder einzelne harmlose Bruchstücke — sie können sich im Körper nicht vermehren.',
            },
          ],
        }),
      },

      /* ---------- Lektion 19 ---------- */
      {
        id: 'smed-l19',
        title: 'Bakterien, Viren & Resistenzen',
        goal: 'Den zellulären Aufbau von Bakterien und Viren klar unterscheiden, begründen warum Antibiotika nicht gegen Viren wirken und die Entstehung von Antibiotikaresistenzen erklären.',
        set: makeSet('smed-l19-set', now, {
          kind: 'general',
          topic: 'Bakterien, Viren & Resistenzen',
          intro: '„Ich habe starken Schnupfen und Halsschmerzen — brauche ich ein Antibiotikum?“ Wer den Unterschied zwischen Bakterien und Viren kennt, schützt nicht nur sich selbst, sondern verhindert gefährliche Resistenzen.',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Akte Erreger-Fahndung: Bakterium oder Virus?',
            role: 'Infektiologie-Detektiv:in',
            setting: 'In einer Hausarztpraxis häufen sich Erkältungspatient:innen, die nach Penicillin fragen — gleichzeitig breiten sich resistente Krankenhauskeime weltweit aus.',
            goal: 'Unterscheide Bakterien und Viren auf Zellebene, verstehe Antibiotika-Angriffspunkte und verhindere unnötigen Selektionsdruck.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Hilft Penicillin gegen ein Grippe- oder Erkältungsvirus?',
            text: 'Penicillin rettet seit Jahrzehnten Millionen Menschenleben bei bakterieller Lungenentzündung oder Wundinfektionen. Hilft es auch, eine klassische Virusgrippe um zwei Tage zu verkürzen?',
            analogy: 'Penicillin ist wie ein Spezialschlüssel für ein Fahrradschloss — bei einem Virus gibt es gar kein Fahrrad mit Schloss!',
            check: {
              type: 'choice',
              q: 'Wie wirkt Penicillin bei einer reinen Virusinfektion (z. B. grippaler Infekt)?',
              options: [
                'Gar nicht — Viren haben keine bakterielle Zellwand und keinen eigenen Stoffwechsel',
                'Es tötet etwa die Hälfte der Viren ab',
                'Es wirkt doppelt so schnell wie bei Bakterien',
              ],
              correct: 0,
              why: 'Exakt! Antibiotika sind gegen Viren **völlig wirkungslos**, schädigen aber unnötig die nützliche Darmflora und fördern Resistenzen.',
            },
          },
          glossary: [
            { term: 'Bakterium (Prokaryot)', def: 'Eigenständiger Einzeller ohne echten Zellkern, aber mit eigenem Stoffwechsel, 70S-Ribosomen und meist stabiler Peptidoglykan-Zellwand.' },
            { term: 'Virus', def: 'Infektiöses Partikel aus Erbgut (DNA oder RNA) + Proteinhülle (Kapsid), ohne eigenen Stoffwechsel — braucht zwingend eine Wirtszelle.' },
            { term: 'Antibiotikum', def: 'Medikament gegen Bakterien, das selektiv bakterielle Strukturen angreift (z. B. Zellwandaufbau durch Penicillin oder 70S-Ribosomen).' },
            { term: 'Antibiotikaresistenz', def: 'Fähigkeit von Bakterien, trotz Antibiotikum zu überleben und sich weiterzuvermehren (z. B. durch Beta-Lactamase-Enzyme oder Effluxpumpen).' },
            { term: 'Antibiotic Stewardship', def: 'Verantwortungsvoller, gezielter Einsatz von Antibiotika: nur bei bakterieller Indikation, richtiger Wirkstoff, korrekte Dosis und Dauer.' },
          ],
          bites: [
            {
              title: 'Bakterien vs. Viren: Lebende Einzeller gegen zelluläre Kapern-Programme',
              text: '**Bakterien** sind vollwertige, eigenständig lebende Zellen (Prokaryoten, ca. $1\\text{–}5\\,\\mu\\text{m}$). Sie besitzen eine eigene **Zellmembran**, fast immer eine stabile **Zellwand aus Peptidoglykan (Murein)**, eigene **70S-Ribosomen** und einen eigenen Stoffwechsel — sie teilen sich selbstständig (und die allermeisten Bakterien in unserem Darm sind sogar nützlich!). **Viren** sind 10- bis 100-mal kleiner, bestehen nur aus **Erbgut (DNA oder RNA)** in einer Proteinhülle (teils mit Fetthülle) und besitzen **weder Zellwand noch Ribosomen noch eigenen Stoffwechsel**. Um sich zu vermehren, müssen sie in eine lebende **Wirtszelle** eindringen und deren Maschinerie (wie ER und Ribosomen) für sich arbeiten lassen.',
              analogy: 'Ein Bakterium ist eine komplette kleine Bäckerei mit eigenen Öfen; ein Virus ist nur ein USB-Stick mit Bauplan, der eine fremde Fabrik kapert, um Kopien von sich drucken zu lassen.',
              takeaway: 'Bakterien sind eigenständige Zellen mit Zellwand und eigenem Stoffwechsel; Viren sind zelllose Erbgut-Pakete ohne eigenen Stoffwechsel.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Merkmal unterscheidet Bakterien grundlegend von Viren?',
                options: [
                  'Bakterien besitzen einen eigenen Stoffwechsel, eigene Ribosomen und meist eine Peptidoglykan-Zellwand',
                  'Nur Viren tragen genetische Information',
                  'Bakterien können sich ausschließlich im Zellkern menschlicher Zellen vermehren',
                ],
                correct: 0,
                why: 'Genau! Genau diese bakteriellen Eigenstrukturen machen Bakterien — und nur Bakterien — für Antibiotika gezielt angreifbar.',
              },
            },
            {
              title: 'Wie Antibiotika wirken — und warum sie bei Viren ins Leere laufen',
              text: 'Ein gutes **Antibiotikum** nutzt gezielt Unterschiede zwischen Bakterienzellen und menschlichen Zellen (**selektive Toxizität**):\n- **Beta-Lactame (z. B. Penicillin, Amoxicillin):** Blockieren den Aufbau der bakteriellen **Peptidoglykan-Zellwand** — wachsende Bakterien platzen, während unsere eigenen Zellen (die gar keine Zellwand besitzen!) verschont bleiben.\n- **Makrolide / Tetracycline:** Blockieren bakterielle **70S-Ribosomen** und stoppen deren Eiweißproduktion (unsere Zellen nutzen größere 80S-Ribosomen).\n- **Gyrasehemmer:** Hemmen bakterielle DNA-Enzyme.\nDa **Viren** weder eine Peptidoglykan-Zellwand noch eigene 70S-Ribosomen besitzen, finden Antibiotika bei ihnen **keinen einzigen Angriffspunkt**! Gegen manche Viren gibt es stattdessen gezielte **Virostatika** (z. B. gegen HIV, Herpes oder Hepatitis C) sowie Impfungen.',
              analogy: 'Wenn du eine Fabrik lahmlegen willst, indem du die Ziegelmauer (Zellwand) angreifst, triffst du damit das Bakterium — aber den USB-Stick (Virus) stört das überhaupt nicht.',
              takeaway: 'Antibiotika greifen gezielt bakterielle Strukturen (Zellwand, 70S-Ribosomen) an — bei Viren fehlen diese Zielstrukturen komplett.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Penicillin schont menschliche Körperzellen vor allem deshalb, weil menschliche Zellen keine Peptidoglykan-Zellwand besitzen.',
                answer: true,
                why: 'Genau das ist das Prinzip der selektiven Toxizität!',
              },
            },
            {
              title: 'Antibiotikaresistenz: Evolution im Zeitraffer verhindern',
              text: 'Wie entstehen gefürchtete multiresistente Keime wie **MRSA**? Nicht, weil ein Bakterium „absichtlich lernt“, sondern durch **Darwinsche Selektion**: In Millionen Bakterien entstehen zufällig kleine **Mutationen** (oder Bakterien tauschen Resistenzgene über ringförmige **Plasmide** untereinander aus!), z. B. ein Enzym (**Beta-Lactamase**), das Penicillin spaltet. Wird ein Antibiotikum unnötig (etwa bei viralem Schnupfen), zu niedrig dosiert oder **zu früh abgebrochen**, sterben nur die empfindlichen Bakterien — die wenigen resistenten überleben konkurrenzlos und vermehren sich explosionsartig! Die beste Gegenwehr heißt **Antibiotic Stewardship**: Antibiotika nur nach ärztlicher Diagnose bei echter bakterieller Infektion, exakt wie verordnet einnehmen, niemals Reste teilen und Basishygiene (Hände!) einhalten.',
              pitfall: '„Mir geht es nach 2 Tagen schon viel besser — ich setze das Antibiotikum einfach ab und hebe die Reste auf!“ Genau so überleben die widerstandsfähigsten Keime, lösen einen Rückfall aus und züchten Resistenzen.',
              takeaway: 'Resistenzen entstehen durch zufällige Mutation/Genübertragung plus Selektionsdruck — gezielter, vollständiger Antibiotika-Einsatz rettet ihre Wirksamkeit.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Was passiert biologisch, wenn ein Patient ein verordnetes Antibiotikum eigenmächtig nach 2 Tagen absetzt, sobald das Fieber sinkt?',
                options: [
                  'Die empfindlichsten Bakterien sind tot, aber noch lebende widerstandsfähigere Bakterien können überleben, sich vermehren und Resistenzen verstärken',
                  'Der Körper wandelt das fehlende Antibiotikum selbst in Antikörper um',
                  'Die Bakterien verwandeln sich sofort in harmlose Viren',
                ],
                correct: 0,
                why: 'Genau! Die ärztlich festgelegte Einnahmedauer stellt sicher, dass auch langsamere, etwas weniger empfindliche Bakterien vollständig eliminiert werden.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau einer menschlichen (eukaryotischen) Körperzelle: Viren kapern insbesondere ER & Ribosomen als fremde Kopierfabrik.',
              diagram: {
                type: 'preset',
                preset: 'zelle',
                title: 'Menschliche Körperzelle (Wirtszelle für Viren)',
              },
            },
            {
              caption: 'Bakterien und Viren im direkten strukturellen und therapeutischen Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Bakterien vs. Viren',
                columns: [
                  {
                    title: 'Bakterien',
                    items: [
                      'Eigenständige Zellen (Prokaryoten)',
                      'Eigener Stoffwechsel & 70S-Ribosomen',
                      'Meist Peptidoglykan-Zellwand',
                      'Antibiotika (z. B. Penicillin) wirksam',
                      'Beispiele: Streptokokken, E. coli',
                    ],
                  },
                  {
                    title: 'Viren',
                    items: [
                      'Keine eigenen Zellen (nur Erbgut + Hülle)',
                      'Kein eigener Stoffwechsel',
                      'Brauchen zwingend eine Wirtszelle',
                      'Antibiotika völlig wirkungslos!',
                      'Beispiele: Influenza, Rhinoviren, SARS-CoV-2',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'So entsteht Antibiotikaresistenz durch Selektionsdruck in einer Bakterienpopulation.',
              diagram: {
                type: 'flow',
                title: 'Selektion resistenter Bakterien',
                steps: [
                  'Gemischte Population: viele sensible, wenige mutierte Keime',
                  'Antibiotikum erzeugt starken Selektionsdruck',
                  'Sensible Bakterien sterben ab',
                  'Resistente Bakterien überleben konkurrenzlos',
                  'Resistenter Stamm dominiert & teilt Plasmide',
                ],
                highlight: 'Resistente Bakterien überleben konkurrenzlos',
              },
            },
          ],
          example: {
            problem: 'Zwei Patient:innen sitzen im Wartezimmer: Patient A hat seit 2 Tagen laufende Nase, leichtes Kratzen im Hals, normalen CRP-Wert und kein hohes Fieber. Patient B hat seit 3 Tagen hohes Fieber ($39{,}4\\,^\\circ\\text{C}$), eitrigen Auswurf, einseitige Rasselgeräusche über der Lunge und stark erhöhtes CRP. Bei wem ist ein Antibiotikum sinnvoll?',
            steps: [
              'Patient A beurteilen: Typisches Bild eines unkomplizierten **viralen** Atemwegsinfekts (z. B. Rhinoviren). Ein Antibiotikum greift Viren nicht an.',
              'Patient B beurteilen: Hohes Fieber, lokalisierter Lungenbefund und stark erhöhtes CRP sprechen klassisch für eine **bakterielle Lungenentzündung** (z. B. Pneumokokken).',
              'Therapie ableiten: Patient A erhält symptomatische Maßnahmen (Ruhe, Flüssigkeit, ggf. Fieber-/Schmerzmittel) — kein Antibiotikum. Patient B erhält nach ärztlicher Untersuchung rasch ein gezieltes Antibiotikum.',
              'Nutzen für alle: Patient B wird lebensrettend behandelt, während Patient A keine Nebenwirkungen (Durchfall, Mikrobiom-Schaden) und keinen unnötigen Resistenzdruck riskiert.',
            ],
            answer: 'Nur bei Patient B (Verdacht auf bakterielle Pneumonie) ist ein Antibiotikum indiziert; bei Patient A (viraler Infekt) ist es wirkungslos und schädlich.',
            checkpoint: {
              afterStep: 1,
              question: 'Warum darf man bei Patient A trotzdem nicht „sicherheitshalber“ Penicillin verschreiben?',
              options: [
                'Es verkürzt virale Erkältungen nicht, stört aber die nützliche Darmflora und selektiert resistente Bakterien im Körper',
                'Weil Penicillin nur im Sommer wirkt',
              ],
              correct: 0,
              explain: 'Genau! Unnötige Antibiotika schaden dem eigenen Mikrobiom und züchten resistente Keime für künftige echte Infektionen.',
            },
            whatIf: {
              question: 'Was, wenn Patient A nach 7 Tagen plötzlich erneut hohes Fieber und starke einseitige Kieferhöhlenschmerzen bekommt?',
              answer: 'Das kann auf eine **bakterielle Sekundärinfektion** (Superinfektion) auf der vorgeschädigten Schleimhaut hindeuten — dann ist eine erneute ärztliche Beurteilung wichtig!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jede Eigenschaft eindeutig Bakterien oder Viren zu.',
              groups: ['Bakterien', 'Viren'],
              items: [
                { text: 'Besitzen eine Peptidoglykan-Zellwand als Angriffspunkt für Penicillin', group: 0 },
                { text: 'Haben keinen eigenen Stoffwechsel und kapern zwingend Wirtszellen', group: 1 },
                { text: 'Vermehren sich selbstständig durch Zellteilung und nutzen eigene 70S-Ribosomen', group: 0 },
                { text: 'Bestehen nur aus DNA oder RNA samt Proteinhülle (Kapsid)', group: 1 },
                { text: 'Antibiotika sind gegen sie prinzipiell wirkungslos', group: 1 },
                { text: 'Leben zu Billionen als nützliches Mikrobiom im menschlichen Darm', group: 0 },
              ],
              hints: ['Eigene Zelle + Zellwand + Antibiotikum = Bakterium; kein Stoffwechsel + Wirtszelle = Virus.'],
              explain: 'Diese klaren biologischen Unterschiede entscheiden über die richtige medizinische Behandlung.',
            },
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'Viren haben keine eigenen Ribosomen. Klicke in der Körperzelle auf das Organell-System, das Viren für die Herstellung ihrer Proteine kapern.',
              diagram: {
                type: 'preset',
                preset: 'zelle',
                title: 'Wirtszelle: Wo lässt das Virus seine Proteine bauen?',
              },
              targetId: 'er',
              hints: ['Gesucht ist die Protein-Fabrik der Zelle rund um den Zellkern (ER & Ribosomen).'],
              explain: 'Viren nutzen das **Endoplasmatische Retikulum & die Ribosomen** der Wirtszelle, um ihre eigenen Hüllproteine herstellen zu lassen.',
            },
            {
              type: 'order',
              afterBite: 2,
              prompt: 'Ordne die Schritte, wie durch falschen Antibiotika-Einsatz ein resistenter Bakterienstamm entsteht.',
              items: [
                'In einer großen Bakterienkolonie tragen wenige Zellen zufällig eine Resistenzmutation',
                'Ein Antibiotikum wird zu kurz oder unnötig eingesetzt (Selektionsdruck)',
                'Die empfindlichen Bakterien sterben rasch ab',
                'Die resistenten Bakterien überleben und vermehren sich ohne Konkurrenz',
                'Der resistente Stamm dominiert und kann Resistenzgene über Plasmide weitergeben',
              ],
              hints: ['Erst zufällige Mutation, dann Selektionsdruck, dann Sterben der Sensiblen, dann Ausbreitung der Resistenten.'],
              explain: 'Bakterien „planen“ keine Resistenz — falscher Selektionsdruck gibt zufällig resistenten Zellen einen riesigen Wachstumsvorteil.',
            },
            {
              type: 'spotError',
              afterBite: 1,
              prompt: 'Finde den gravierenden Behandlungsfehler in diesem Alltagsszenario.',
              steps: [
                'Jonas hat wegen einer ärztlich gesicherten bakteriellen Mandelentzündung ein 7-Tage-Antibiotikum erhalten.',
                'Er nimmt die Tabletten pünktlich im vorgegebenen Zeitabstand mit einem Glas Wasser ein.',
                'Am 3. Tag ist sein Fieber weg — er beendet die Einnahme sofort und hebt die restlichen Tabletten für die nächste Erkältung seiner Schwester auf.',
                'Bei Verschlechterung oder Hautausschlag würde er die Arztpraxis kontaktieren.',
              ],
              errorIndex: 2,
              fixes: [
                'Das Antibiotikum darf weder vorzeitig abgebrochen noch ohne Diagnose weitergegeben werden — sonst drohen Rückfall und Resistenzbildung.',
                'Man darf Antibiotika niemals mit Wasser einnehmen.',
                'Bei einer bakteriellen Mandelentzündung helfen grundsätzlich nur Virostatika.',
              ],
              correctFix: 0,
              hints: ['Achte auf Einnahmedauer und das Weitergeben von Rest-Medikamenten!'],
              explain: 'Abgebrochene Therapien und „Selbstbedienung“ aus alten Packungen sind Haupttreiber vermeidbarer Antibiotikaresistenzen.',
            },
            {
              type: 'scenario',
              prompt: 'Boss-Szenario Infekt-Sprechstunde: Entscheide fundiert bei zwei Fällen, um Heilung zu sichern und das Resistenzrisiko niedrig zu halten.',
              meters: [
                { id: 'genesung', label: 'Patientensicherheit', init: 60, min: 0, max: 100, unit: '%' },
                { id: 'resistenz', label: 'Resistenzrisiko', init: 20, min: 0, max: 100, unit: '%' },
              ],
              start: 'i1',
              nodes: [
                {
                  id: 'i1',
                  text: 'Fall 1: Eine 26-Jährige kommt mit klassischem viralem Schnupfen, leichtem Husten und 37,6 °C seit 2 Tagen. Sie fragt: „Können Sie mir bitte schnell Amoxicillin aufschreiben, ich will am Wochenende fit sein?“',
                  choices: [
                    {
                      text: 'Ich erkläre empathisch, dass Erkältungen fast immer viral sind, Antibiotika dort nicht wirken und empfehle Ruhe, Flüssigkeit sowie Warnzeichen-Check.',
                      next: 'i2_good',
                      score: 2,
                      feedback: 'Perfektes Antibiotic Stewardship! Kein unnötiger Selektionsdruck und ehrliche Aufklärung.',
                      effects: { genesung: 20, resistenz: -10 },
                    },
                    {
                      text: 'Ich gebe das Antibiotikum sicherheitshalber sofort mit, damit sie beruhigt ist.',
                      next: 'i2_bad',
                      score: 0,
                      feedback: 'Wirkungslos gegen Viren, schädigt das Darmmikrobiom und treibt Resistenzen nach oben.',
                      effects: { genesung: -15, resistenz: 35 },
                    },
                  ],
                },
                {
                  id: 'i2_good',
                  text: 'Fall 2: Ein Patient mit gesicherter bakterieller Harnwegsinfektion fragt, ob er das verschriebene Antibiotikum nach 1 Tag absetzen darf, sobald das Brennen weg ist.',
                  choices: [
                    {
                      text: 'Klar verneinen: Vollständig nach ärztlichem Plan einnehmen, damit keine widerstandsfähigen Restkeime überleben und einen Rückfall auslösen.',
                      next: 'end_win',
                      score: 2,
                      feedback: 'Vorbildlich! Vollständige Einnahme verhindert Rückfälle und Selektion resistenter Stämme.',
                      effects: { genesung: 20, resistenz: -5 },
                    },
                    {
                      text: 'Zustimmen — sobald keine Schmerzen mehr da sind, sind garantiert alle Bakterien verschwunden.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Riskant: Symptome verschwinden oft, bevor die letzten Bakterien eliminiert sind.',
                      effects: { genesung: -15, resistenz: 30 },
                    },
                  ],
                },
                {
                  id: 'i2_bad',
                  text: 'Am nächsten Tag entwickelt die Patientin aus Fall 1 Durchfall durch die gestörte Darmflora — der Schnupfen ist unverändert. Wie berätst du Fall 2 (gesicherte bakterielle Infektion)?',
                  choices: [
                    {
                      text: 'Diesmal strikt evidenzbasiert: Antibiotikum exakt wie verordnet bis zum Ende nehmen und keine Reste aufbewahren.',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Gute Korrektur für Fall 2 — künftig auch bei viralen Infekten standhaft bleiben!',
                      effects: { genesung: 15, resistenz: -10 },
                    },
                    {
                      text: 'Halbe Dosis nehmen, um Tabletten zu sparen.',
                      next: 'end_low',
                      score: 0,
                      feedback: 'Unterdosierung ist der perfekte Nährboden für resistente Bakterien!',
                      effects: { genesung: -20, resistenz: 30 },
                    },
                  ],
                },
                {
                  id: 'end_win',
                  text: 'Hervorragend! Hohe Patientensicherheit und minimales Resistenzrisiko — genau so bleiben Antibiotika für echte Notfälle wirksam.',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Teilweise sicher, aber jeder unnötige oder abgebrochene Antibiotika-Einsatz erhöht das Resistenzrisiko unnötig.',
                  choices: [],
                },
                {
                  id: 'end_low',
                  text: 'Hohes Resistenzrisiko! Weder Gabe bei Viren noch Unterdosierung sind medizinisch vertretbar. Spiel den Fall nochmal sauber durch.',
                  choices: [],
                },
              ],
              hints: ['Viren = kein Antibiotikum; gesicherte bakterielle Infektion = richtige Dosis & vollständige Dauer.'],
              explain: 'Rationaler Antibiotika-Einsatz schützt gleichzeitig den einzelnen Patienten und die Wirksamkeit dieser lebensrettenden Medikamente weltweit.',
            },
          ],
        }),
      },

      /* ---------- Lektion 20 ---------- */
      {
        id: 'smed-l20',
        title: 'Grundlagen der Pharmakologie',
        goal: 'Pharmakokinetik (LADME & Halbwertszeit) und Pharmakodynamik (Agonist vs. Antagonist) klar trennen und Konzentrationsverläufe nach Halbwertszeiten berechnen.',
        set: makeSet('smed-l20-set', now, {
          kind: 'general',
          topic: 'Grundlagen der Pharmakologie',
          intro: 'Warum muss man manche Tabletten dreimal täglich nehmen und andere nur einmal pro Woche — und wie kann ein Gegengift wie Naloxon binnen Minuten eine Überdosis stoppen? Willkommen in der Pharmakologie!',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Dosierungs-Labor: Weg und Wirkung eines Wirkstoffs',
            role: 'Klinische:r Pharmakologie-Junior',
            setting: 'Ein Wirkstoff soll sicher im therapeutischen Fenster bleiben — hoch genug für Wirkung, tief genug ohne Toxizität.',
            goal: 'Beherrsche das LADME-Modell, berechne Spiegel über die Halbwertszeit und unterscheide Agonisten von Antagonisten.',
          },
          glossary: [
            { term: 'Pharmakokinetik', def: '„Was macht der Körper mit dem Medikament?“ — beschreibt Aufnahme, Verteilung, Umbau und Ausscheidung (LADME).' },
            { term: 'Pharmakodynamik', def: '„Was macht das Medikament mit dem Körper?“ — beschreibt Wirkort, Rezeptorbindung, Stärke und Nebenwirkungen.' },
            { term: 'Halbwertszeit (t½)', def: 'Zeitspanne, in der die Wirkstoffkonzentration im Blutplasma auf genau die Hälfte (50 %) absinkt.' },
            { term: 'Therapeutische Breite', def: 'Sicherheitsabstand zwischen minimal wirksamer Dosis und beginnender giftiger (toxischer) Dosis.' },
            { term: 'Agonist vs. Antagonist', def: 'Ein Agonist bindet an den Rezeptor und löst eine Wirkung aus; ein Antagonist blockiert den Rezeptor ohne eigene Aktivierung.' },
          ],
          bites: [
            {
              title: 'Pharmakokinetik: Das LADME-Modell (Weg durch den Körper)',
              text: 'Die **Pharmakokinetik** verfolgt den gesamten Lebensweg eines Wirkstoffs im Körper in fünf Stationen (**LADME**):\n1. **L – Liberation:** Der Wirkstoff löst sich aus der Tablette oder Kapsel (Retard-Tabletten geben ihn bewusst langsam frei).\n2. **A – Absorption:** Aufnahme über Darm, Lunge, Haut oder direkt per Injektion ins Blut. Oral geschluckte Mittel fließen über die Pfortader zuerst durch die **Leber** — wird dort schon ein großer Teil abgebaut, spricht man vom **First-Pass-Effekt**.\n3. **D – Distribution:** Verteilung über das Blut in die Zielgewebe (Hindernisse z. B. die **Blut-Hirn-Schranke**).\n4. **M – Metabolismus:** Chemischer Umbau meist in der **Leber** (v. a. CYP450-Enzyme), um Stoffe wasserlöslicher zu machen.\n5. **E – Exkretion:** Ausscheidung überwiegend über die **Nieren** (Urin) oder die Galle (Stuhl).',
              analogy: 'Wie ein Paketversand: Auspacken (L), Einladen ins Fahrzeug (A), Ausfahren in die Stadtteile (D), Umverpacken im Depot (M) und Recycling/Abtransport (E).',
              takeaway: 'Pharmakokinetik = Körper wirkt auf Medikament (LADME); Leber baut um (Metabolismus/First-Pass), Niere scheidet aus (Exkretion).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum muss Insulin unter die Haut gespritzt statt als normale Tablette geschluckt werden?',
                options: [
                  'Als Peptidhormon würde Insulin im Magen-Darm-Trakt von Verdauungsenzymen zersetzt, bevor es ins Blut aufgenommen (absorbiert) wird',
                  'Weil der Darm überhaupt keine Stoffe aufnehmen kann',
                  'Weil Insulin erst in der Lunge aktiviert wird',
                ],
                correct: 0,
                why: 'Genau! Das ist ein klassisches Beispiel für die Absorption und den Schutz vor enzymatischem Abbau im Verdauungstrakt.',
              },
            },
            {
              title: 'Halbwertszeit ($t_{1/2}$), Steady State & therapeutische Breite',
              text: 'Die meisten Medikamente werden proportional zu ihrer aktuellen Konzentration ausgeschieden (Elimination 1. Ordnung). Die zentrale Kennzahl ist die **Halbwertszeit $t_{1/2}$**: Nach jeder verstrichenen Halbwertszeit halbiert sich der Blutspiegel:\n$$C(t) = C_0 \\cdot 0{,}5^{t / t_{1/2}}$$\nNach 1 $t_{1/2}$ sind noch **50 %** vorhanden, nach 2 $t_{1/2}$ noch **25 %**, nach 3 $t_{1/2}$ **12,5 %**, und nach **5 Halbwertszeiten** nur noch ~3 % (praktisch eliminiert). Umgekehrt erreicht man bei regelmäßiger Einnahme nach etwa **4 bis 5 Halbwertszeiten** das konstante Fließgleichgewicht (**Steady State**). Entscheidend für die Sicherheit ist die **therapeutische Breite**: Ist sie groß (z. B. Penicillin), sind kleine Schwankungen harmlos; ist sie eng (z. B. Lithium, Digitoxin, Warfarin), können schon geringe Überdosierungen oder eine geschwächte **Niere** (verlängerte $t_{1/2}$!) toxisch werden.',
              analogy: 'Stell dir ein Waschbecken mit offenem Abfluss vor: Wenn du regelmäßig die gleiche Menge nachgießt, pendelt sich der Wasserstand nach 4–5 Zyklen stabil ein (Steady State) — verstopft der Abfluss (Nierenschwäche), läuft es über!',
              takeaway: 'Nach jeder Halbwertszeit sinkt der Spiegel um 50 % ($C(t) = C_0 \\cdot 0{,}5^{t/t_{1/2}}$); bei Nieren- oder Leberschwäche droht gefährliche Kumulation.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Ein Wirkstoff startet bei $C_0 = 80\\,\\text{mg/L}$ und hat eine Halbwertszeit von $t_{1/2} = 6\\,\\text{Stunden}$. Wie hoch ist die Konzentration nach $12\\,\\text{Stunden}$?',
                options: ['40 mg/L', '20 mg/L', '10 mg/L'],
                correct: 1,
                why: 'Genau! 12 Stunden entsprechen genau 2 Halbwertszeiten: $80 \\to 40 \\to 20\\,\\text{mg/L}$ ($80 \\cdot 0{,}5^2 = 20$).',
              },
            },
            {
              title: 'Pharmakodynamik: Agonist vs. Antagonist am Rezeptor',
              text: 'Während die Kinetik den Weg beschreibt, fragt die **Pharmakodynamik**: *Was tut der Wirkstoff an seinem Zielort?* Die meisten Medikamente binden hochspezifisch an **Rezeptoren**, Enzyme oder Ionenkanäle:\n- **Agonist:** Bindet an den Rezeptor **und aktiviert ihn** — ahmt also den körpereigenen Botenstoff nach (z. B. **Salbutamol** im Asthma-Spray aktiviert $\\beta_2$-Rezeptoren und weitet sofort die Bronchien; Morphin aktiviert Opioid-Rezeptoren gegen stärkste Schmerzen).\n- **Antagonist (Blocker):** Bindet fest an denselben Rezeptor, **löst aber selbst keine Wirkung aus** und versperrt dem körpereigenen Botenstoff (oder einem Gift) den Platz! Beispiele: **Betablocker** blockieren Adrenalin am Herzen (Puls & Blutdruck sinken); **Naloxon** verdrängt Opioide blitzschnell vom Rezeptor und rettet bei einer Überdosis das Leben.',
              contrast: {
                myth: '„Ein Antagonist zerstört das andere Medikament chemisch im Blut.“',
                reality: 'Nein — ein kompetitiver Antagonist besetzt einfach das **Schlüsselloch (Rezeptor)**, ohne es umzudrehen! Deshalb muss man bei kurzwirksamen Gegengiften (z. B. Naloxon mit kurzer $t_{1/2}$) die Person weiter überwachen, falls das länger wirkende Opioid später wieder andockt.',
                why: 'Rezeptor-Besetzung und Halbwertszeit wirken klinisch immer zusammen!',
              },
              takeaway: 'Agonist = passender Schlüssel, der dreht (aktiviert); Antagonist = Schlüssel, der das Schloss blockiert (hemmt).',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Ein Betablocker wirkt am Herzen als Antagonist, weil er Adrenalin-Rezeptoren besetzt, ohne sie selbst zu aktivieren.',
                answer: true,
                why: 'Richtig! Durch die Blockade der $\\beta_1$-Rezeptoren schlägt das Herz ruhiger und verbraucht weniger Sauerstoff.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die fünf Stationen der Pharmakokinetik (LADME) von der Tablette bis zur Ausscheidung.',
              diagram: ladmeFlow,
            },
            {
              caption: 'Exponentieller Konzentrationsabfall eines Wirkstoffs mit $C_0 = 100\\,\\text{mg/L}$ und $t_{1/2} = 4\\,\\text{h}$.',
              diagram: {
                type: 'plot',
                title: 'Abbaukurve nach Halbwertszeit (t½ = 4 h)',
                x: { label: 'Zeit t (h)', min: 0, max: 16 },
                y: { label: 'Konzentration (mg/L)', min: 0, max: 110 },
                functions: [{ label: 'C(t) = 100 · 0,5^(t/4)', expr: '100 * 0.5^(x / 4)' }],
                points: [
                  { x: 4, label: '1 t½: 50 mg/L' },
                  { x: 8, label: '2 t½: 25 mg/L' },
                  { x: 12, label: '3 t½: 12,5 mg/L' },
                ],
              },
            },
            {
              caption: 'Agonist und Antagonist an demselben Zielrezeptor im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Agonist vs. Antagonist (Pharmakodynamik)',
                columns: [
                  {
                    title: 'Agonist (Aktivator)',
                    items: [
                      'Bindet am Rezeptor und aktiviert ihn',
                      'Ahmt körpereigenen Botenstoff nach',
                      'Beispiel: Salbutamol (weitet Bronchien)',
                      'Beispiel: Adrenalin, Morphin',
                    ],
                  },
                  {
                    title: 'Antagonist (Blocker)',
                    items: [
                      'Bindet am Rezeptor ohne Eigenwirkung',
                      'Blockiert Botenstoff oder Gift',
                      'Beispiel: Betablocker (bremst Puls)',
                      'Beispiel: Naloxon (Opioid-Gegengift)',
                    ],
                  },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein Antibiotikum erreicht nach der Gabe eine Startkonzentration von $C_0 = 160\\,\\text{mg/L}$ und besitzt eine Halbwertszeit von $t_{1/2} = 4\\,\\text{Stunden}$. Wann fällt der Spiegel auf genau $20\\,\\text{mg/L}$ — und was passiert, wenn die Nierenfunktion um die Hälfte abnimmt ($t_{1/2} = 8\\,\\text{h}$)?',
            steps: [
              'Anzahl der Halbwertszeiten bestimmen: $160 \\to 80 \\to 40 \\to 20\\,\\text{mg/L}$ sind exakt **3 Halbwertszeiten** ($0{,}5^3 = 1/8$).',
              'Zeitpunkt berechnen: $t = 3 \\cdot 4\\,\\text{h} = 12\\,\\text{Stunden}$.',
              'Nierenschwäche prüfen ($t_{1/2} = 8\\,\\text{h}$): Nach 12 Stunden sind erst $12 / 8 = 1{,}5$ Halbwertszeiten vergangen → $160 \\cdot 0{,}5^{1{,}5} \\approx 56{,}6\\,\\text{mg/L}$ (fast dreimal so hoch!).',
              'Klinische Konsequenz: Bei eingeschränkter Nierenfunktion müssen renal ausgeschiedene Medikamente ärztlich in Dosis reduziert oder im Einnahmeintervall verlängert werden, um Vergiftungen zu vermeiden.',
            ],
            answer: 'Bei normaler Niere ($t_{1/2}=4\\,\\text{h}$) werden $20\\,\\text{mg/L}$ nach $12\\,\\text{h}$ erreicht; bei doppelter $t_{1/2}$ erst nach $24\\,\\text{h}$.',
            checkpoint: {
              afterStep: 1,
              question: 'Wie viel Prozent der Anfangsmenge sind nach genau 3 Halbwertszeiten noch im Blut?',
              options: ['12,5 % (ein Achtel)', '33,3 % (ein Drittel)'],
              correct: 0,
              explain: 'Exakt: $100\\% \\to 50\\% \\to 25\\% \\to 12{,}5\\%$.',
            },
            whatIf: {
              question: 'Warum dauert es bei einem Schlafmittel mit $t_{1/2} = 24\\,\\text{h}$ rund 5 Tage, bis es vollständig aus dem Körper verschwunden ist?',
              answer: 'Weil erst nach etwa 5 Halbwertszeiten ($5 \\cdot 24\\,\\text{h} = 120\\,\\text{h} = 5\\,\\text{Tage}$) weniger als 4 % im Blut verbleiben — deshalb verursachen langwirksame Schlafmittel oft Tagesmüdigkeit („Hangover“).',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'tune',
              afterBite: 1,
              prompt: 'Pharmakokinetik-Simulator: Ein Medikament startet bei $C_0 = 100\\,\\text{mg/L}$ mit $t_{1/2} = 4\\,\\text{h}$. Finde mit dem Zeitregler $t$ (und prüfe den Einfluss von $t_{1/2}$), wann der Plasmaspiegel genau die Zielkonzentration von **25 mg/L** erreicht!',
              expr: 'C0 * 0.5^(t / tHalf)',
              vars: [
                { name: 'C0', label: 'Startspiegel C₀', min: 80, max: 200, step: 20, init: 100, unit: 'mg/L' },
                { name: 'tHalf', label: 'Halbwertszeit t½', min: 2, max: 12, step: 1, init: 4, unit: 'h' },
                { name: 't', label: 'Zeit nach Gabe t', min: 0, max: 24, step: 1, init: 2, unit: 'h' },
              ],
              result: { label: 'Plasmakonzentration C(t)', unit: 'mg/L' },
              plot: { xVar: 't', min: 0, max: 24 },
              goal: {
                kind: 'target',
                value: 25,
                tolerance: 1.5,
                claim: 'Zielspiegel 25 mg/L (±1,5 mg/L) getroffen',
              },
              predictFirst: {
                q: 'Wie viele Halbwertszeiten müssen vergehen, damit 100 mg/L auf 25 mg/L absinken?',
                options: ['Genau 1 Halbwertszeit', 'Genau 2 Halbwertszeiten (100 → 50 → 25)', 'Genau 4 Halbwertszeiten'],
                correct: 1,
              },
              hints: [
                'Lass C₀ = 100 mg/L und t½ = 4 h stehen und überlege: 2 Halbwertszeiten × 4 h = 8 h!',
                'Bei C₀ = 100, t½ = 4 und t = 8 gilt 100 · 0,5^(8/4) = 100 · 0,25 = 25 mg/L.',
              ],
              explain: 'Jede Halbwertszeit halbiert den aktuellen Spiegel: Nach 2 Halbwertszeiten bleibt exakt ein Viertel (25 %) der Startkonzentration.',
            },
            makeLabelTask(
              'Beschrifte die fünf Stationen des LADME-Modells der Pharmakokinetik.',
              ladmeFlow,
              [0, 1, 2, 3, 4],
              ['L-A-D-M-E: Freisetzung → Aufnahme → Verteilung → Umbau (Leber) → Ausscheidung (Niere).'],
              'Jeder dieser fünf Schritte entscheidet mit darüber, wie viel Wirkstoff tatsächlich am Zielorgan ankommt.',
            ),
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jede Fragestellung der Pharmakokinetik oder der Pharmakodynamik zu.',
              groups: ['Pharmakokinetik (Körper → Wirkstoff)', 'Pharmakodynamik (Wirkstoff → Körper)'],
              items: [
                { text: 'Wie schnell baut die Leber den Wirkstoff über CYP450-Enzyme ab?', group: 0 },
                { text: 'Wirkt das Medikament am β₁-Rezeptor als Agonist oder als Antagonist?', group: 1 },
                { text: 'Wie viel Prozent des Wirkstoffs gehen durch den First-Pass-Effekt verloren?', group: 0 },
                { text: 'Um wie viel mmHg senkt der Rezeptorblocker den Blutdruck?', group: 1 },
                { text: 'Wie lange dauert die Ausscheidung über die Nieren (Halbwertszeit t½)?', group: 0 },
                { text: 'Verdrängt Naloxon ein Opioid erfolgreich vom Opioid-Rezeptor?', group: 1 },
              ],
              hints: ['Weg/Abbau/Spiegel = Kinetik; Rezeptor/Wirkung/Blockade = Dynamik.'],
              explain: 'Merksatz: Kinetik = „Bewegung“ des Wirkstoffs im Körper; Dynamik = „Kraft/Wirkung“ des Wirkstoffs am Rezeptor.',
            },
            {
              type: 'connect',
              afterBite: 2,
              prompt: 'Verbinde jeden pharmakologischen Begriff mit seinem klinischen Beispiel.',
              nodes: [
                { id: 'ago', label: 'Agonist', role: 'Begriff' },
                { id: 'ant', label: 'Antagonist', role: 'Begriff' },
                { id: 'fpe', label: 'First-Pass-Effekt', role: 'Begriff' },
                { id: 'ss', label: 'Steady State', role: 'Begriff' },
                { id: 'salb', label: 'Salbutamol weitet Bronchien am β₂-Rezeptor', role: 'Beispiel' },
                { id: 'nal', label: 'Naloxon blockiert Opioid-Rezeptor im Notfall', role: 'Beispiel' },
                { id: 'leber', label: 'Teilabbau oraler Wirkstoffe in der Leber', role: 'Beispiel' },
                { id: 'fuenf', label: 'Konstanter Wirkspiegel nach ca. 4–5 Halbwertszeiten', role: 'Beispiel' },
              ],
              edgeKinds: [{ id: 'zeigt', label: 'zeigt sich bei', tone: 'violet' }],
              expected: [
                { from: 'ago', to: 'salb', kind: 'zeigt' },
                { from: 'ant', to: 'nal', kind: 'zeigt' },
                { from: 'fpe', to: 'leber', kind: 'zeigt' },
                { from: 'ss', to: 'fuenf', kind: 'zeigt' },
              ],
              hints: ['Aktivierung = Salbutamol; Blockade = Naloxon; Leber-Vorabbau = First-Pass; 4–5 HWZ = Steady State.'],
              explain: 'Mit diesen vier Kernkonzepten verstehst du fast jeden Beipackzettel auf einem völlig neuen Niveau.',
            },
            {
              type: 'case',
              facts: 'Ein 76-jähriger Patient mit stark eingeschränkter Nierenfunktion nimmt ein Herzmedikament mit enger therapeutischer Breite ein, das fast vollständig über die Nieren ausgeschieden wird. Seit einigen Tagen klagt er über Übelkeit, Sehstörungen und auffallend langsamen Puls.',
              question: 'Erkläre mithilfe von LADME, Halbwertszeit und therapeutischer Breite, warum es trotz unveränderter Standarddosis zu einer Überdosierung (Kumulation) kommen konnte, und was das für den klinischen Umgang bedeutet.',
              rubric: [
                { criterion: 'Exkretion (E in LADME) betroffen: Verminderte Nierenausscheidung verlängert die Halbwertszeit (t½) deutlich', points: 3 },
                { criterion: 'Kumulation erklärt: Bei gleichbleibender Zufuhr, aber verlangsamter Ausscheidung steigt der Wirkstoffspiegel stetig an', points: 3 },
                { criterion: 'Enge therapeutische Breite eingeordnet: Bereits mäßig erhöhte Spiegel überschreiten die Toxizitätsgrenze', points: 2 },
                { criterion: 'Klinische Konsequenz: Sofortige ärztliche Abklärung, Spiegel-/Nierenkontrolle und Dosisanpassung (nie eigenmächtig raten)', points: 2 },
              ],
              solution: 'Da das Medikament überwiegend renal (Exkretion in LADME) ausgeschieden wird, verlängert die Nierenschwäche seine Halbwertszeit erheblich. Nimmt der Patient weiterhin die normale Tagesdosis ein, wird mehr zugeführt als abgebaut — der Wirkstoff staut sich im Blut an (Kumulation). Weil das Mittel eine enge therapeutische Breite hat, reicht dieser Anstieg schnell in den toxischen Bereich (Übelkeit, Sehstörungen, Bradykardie). Der Befund gehört umgehend ärztlich abgeklärt (Blutspiegel, Nierenwerte/eGFR, EKG) mit anschließender ärztlicher Dosisanpassung.',
              hints: [
                'Denk an die Badewanne: Gleicher Zulauf, aber halb verstopfter Abfluss (Niere) → was passiert mit dem Pegel?',
                'Welcher Buchstabe in LADME ist gestört, und warum ist eine enge therapeutische Breite hier besonders heikel?',
              ],
            },
          ],
        }),
      },
    ],
    test: makeSet('smed-st5-test', now, {
      kind: 'general',
      topic: 'Stufentest Stufe 5: Immunsystem, Infektionen & Pharmakologie',
      intro: 'Prüfe dein Verständnis von Stufe 5: 5 abwechslungsreiche Aufgaben zu angeborener und adaptiver Abwehr, Bakterien vs. Viren, Impfungen und Pharmakologie.',
      tasks: [
        {
          type: 'classify',
          prompt: 'Ordne jeden Abwehrmechanismus der angeborenen oder der adaptiven Immunität zu.',
          groups: ['Angeborene Abwehr', 'Adaptive Abwehr'],
          items: [
            { text: 'Hautbarriere, Magensäure und Makrophagen (Reaktion binnen Minuten)', group: 0 },
            { text: 'B-Plasmazellen mit maßgeschneiderten IgG-Antikörpern', group: 1 },
            { text: 'Komplementsystem (Opsonierung und Porenbildung)', group: 0 },
            { text: 'Zytotoxische T-Killerzellen (CD8⁺) und Gedächtniszellen', group: 1 },
          ],
          hints: ['Sofort & unspezifisch = angeboren; spezifische B-/T-Zellen & Gedächtnis = adaptiv.'],
          explain: 'Beide Systeme greifen nahtlos ineinander — die angeborene Abwehr hält die Stellung, bis die adaptive Spezialeinheit bereit ist.',
        },
        {
          type: 'calc',
          problem: 'Ein Wirkstoff hat eine Ausgangskonzentration von $C_0 = 200\\,\\text{mg/L}$ und eine Halbwertszeit von $t_{1/2} = 5\\,\\text{Stunden}$. Welche Konzentration liegt nach genau $15\\,\\text{Stunden}$ vor?',
          answer: {
            type: 'choice',
            value: '25 mg/L',
            options: ['100 mg/L', '50 mg/L', '25 mg/L', '12,5 mg/L'],
          },
          hints: ['Wie viele Halbwertszeiten passen in 15 Stunden? 15 / 5 = 3!'],
          steps: [
            'Halbwertszeiten zählen: $15\\,\\text{h} / 5\\,\\text{h} = 3$ Halbwertszeiten.',
            'Dreimal halbieren: $200 \\to 100 \\to 50 \\to 25\\,\\text{mg/L}$.',
            'Formel-Probe: $200 \\cdot 0{,}5^3 = 200 \\cdot 0{,}125 = 25\\,\\text{mg/L}$.',
          ],
        },
        {
          type: 'spotError',
          prompt: 'Finde die fachlich falsche Aussage im folgenden Beratungsgespräch.',
          steps: [
            'Die fünf Kardinalsymptome einer Entzündung sind Rötung, Wärme, Schwellung, Schmerz und Funktionsverlust.',
            'Bei einer bakteriellen Infektion blockiert Penicillin den Aufbau der bakteriellen Zellwand.',
            'Bei einer viralen Grippe hilft ein Antibiotikum, weil es die Zellwand der Grippeviren auflöst.',
            'Eine aktive Impfung regt den Körper an, eigene Gedächtniszellen aufzubauen.',
          ],
          errorIndex: 2,
          fixes: [
            'Viren besitzen keine Zellwand und keinen eigenen Stoffwechsel — Antibiotika sind gegen Viren komplett wirkungslos.',
            'Penicillin greift eigentlich nur menschliche Zellen an.',
            'Aktive Impfungen bilden niemals Gedächtniszellen.',
          ],
          correctFix: 0,
          hints: ['Haben Viren überhaupt eine Zellwand?'],
          explain: 'Antibiotika wirken ausschließlich gegen Bakterien — niemals gegen Viren.',
        },
        {
          type: 'order',
          prompt: 'Bringe den Weg einer oral geschluckten Tablette im LADME-Modell in die korrekte Reihenfolge.',
          items: [
            'Liberation: Wirkstoff löst sich im Magen-Darm-Trakt aus der Tablette',
            'Absorption: Wirkstoff gelangt durch die Darmwand ins Blut (First-Pass in der Leber)',
            'Distribution: Verteilung über den Blutkreislauf ins Zielgewebe',
            'Metabolismus & Exkretion: Umbau in der Leber und Ausscheidung über Niere/Galle',
          ],
          hints: ['Merkwort L-A-D-M-E!'],
          explain: 'Das LADME-Schema beschreibt vollständig, wie der Körper ein Medikament verarbeitet.',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen zu Immunologie und Pharmakologie treffen zu? (Wähle alle richtigen)',
          options: [
            'Eine passive Immunisierung schützt sofort, hinterlässt aber keine eigenen Gedächtniszellen.',
            'Ein Antagonist besetzt einen Rezeptor und blockiert ihn, ohne selbst eine aktivierende Wirkung auszulösen.',
            'Das vorzeitige Absetzen eines Antibiotikums fördert die Selektion resistenter Bakterien.',
            'mRNA-Impfstoffe bauen sich dauerhaft in die menschliche Zellkern-DNA ein.',
          ],
          correct: [0, 1, 2],
          hints: ['Prüfe Aussage 4: Betritt Impf-mRNA überhaupt den Zellkern?'],
          explain: 'mRNA bleibt im Zytoplasma und wird rasch abgebaut — alle anderen drei Aussagen sind zentrale Grundpfeiler moderner Medizin.',
        },
      ],
    }),
    project: {
      title: 'Praxisprojekt Stufe 5: Aufklärungsblatt „Infekt, Impfung & sichere Medikamenteneinnahme“',
      brief: 'Erstelle ein kompaktes, wissenschaftlich präzises Patienten-Merkblatt für eine Hausarztpraxis, das vier häufige Alltagsfragen verständlich und empathisch klärt: (1) Warum man bei viralem Schnupfen kein Antibiotikum bekommt, (2) wie eine Impfung das Immungedächtnis trainiert, (3) was die 5 Entzündungszeichen bedeuten und (4) warum Dosierabstände (Halbwertszeit) und Nierenfunktion bei Medikamenten so wichtig sind.',
      steps: [
        'Bakterien vs. Viren: Erkläre in maximal 5 Sätzen anschaulich den Aufbau-Unterschied, warum Penicillin nicht gegen Viren wirkt und wie Resistenzen entstehen.',
        'Impfprinzip: Erkläre den Unterschied zwischen aktiver (mit Gedächtniszellen) und passiver Immunisierung anhand eines alltagsnahen Beispiels.',
        'Entzündung & Fieber: Liste die 5 Kardinalsymptome auf Deutsch und erkläre kurz, warum moderates Fieber eine sinnvolle Abwehrreaktion ist (inkl. Hinweis auf Warnzeichen).',
        'Pharmakologie im Alltag: Erkläre an einem konkreten Rechenbeispiel ($C_0 = 100\\,\\text{mg/L}$, $t_{1/2} = 6\\,\\text{h}$), warum feste Einnahmeabstände nötig sind und was der Unterschied zwischen Agonist und Antagonist ist.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Bakterien vs. Viren & Antibiotikaresistenz fachlich korrekt und verständlich erklärt', points: 3 },
        { criterion: 'Aktive vs. passive Immunisierung inkl. Rolle der Gedächtniszellen sauber unterschieden', points: 2 },
        { criterion: 'Alle 5 Kardinalsymptome der Entzündung & Fieber-Sollwertprinzip korrekt dargestellt', points: 2 },
        { criterion: 'Halbwertszeit-Rechenbeispiel ($100 \\to 50 \\to 25\\,\\text{mg/L}$ nach 6/12 h) + Agonist/Antagonist präzise erläutert', points: 3 },
      ],
      starter: `1. Warum kein Antibiotikum bei Erkältung?
...

2. So trainiert eine Impfung dein Immunsystem:
...

3. Entzündung & Fieber richtig einordnen:
...

4. Medikamente, Halbwertszeit & Rezeptorwirkung:
...`,
      solution: `1. Warum kein Antibiotikum bei Erkältung?
Bakterien sind eigenständige Zellen mit eigenem Stoffwechsel und Zellwand; Viren besitzen weder Zellwand noch Stoffwechsel und nutzen unsere Körperzellen als Kopierfabrik. Antibiotika wie Penicillin greifen gezielt bakterielle Zellwände an und sind bei viralen Erkältungen komplett wirkungslos — unnötige oder abgebrochene Einnahmen zerstören stattdessen nützliche Darmbakterien und fördern durch Selektionsdruck resistente Keime.

2. So trainiert eine Impfung dein Immunsystem:
Bei einer aktiven Impfung lernt das Immunsystem harmlose Erreger-Antigene kennen und bildet eigene Antikörper sowie langlebige Gedächtniszellen (Sekundärantwort in 1–3 Tagen). Eine passive Impfung liefert dagegen fertige Antikörper für sofortigen Notfallschutz (z. B. nach ungeschützter Tetanus-Verletzung), hält aber nur wenige Wochen und erzeugt kein eigenes Gedächtnis.

3. Entzündung & Fieber richtig einordnen:
Die fünf Zeichen Rötung, Überwärmung, Schwellung, Schmerz und eingeschränkte Funktion zeigen, dass der Körper Durchblutung und Abwehrzellen gezielt an den Infektionsort lenkt. Auch Fieber (≥ 38,0 °C) ist eine geregelte Sollwert-Erhöhung im Hypothalamus, die Abwehrprozesse unterstützt (bei sehr hohem Fieber, Atemnot, Nackensteifigkeit oder Kreislaufproblemen stets ärztlich abklären).

4. Medikamente, Halbwertszeit & Rezeptorwirkung:
Bei C₀ = 100 mg/L und einer Halbwertszeit von t½ = 6 h sinkt der Blutspiegel nach 6 h auf 50 mg/L und nach 12 h auf 25 mg/L — feste Einnahmeabstände halten den Wirkstoff stabil im therapeutischen Fenster (bei Nierenschwäche verlängert sich t½, weshalb ärztliche Dosisanpassungen wichtig sind). Am Zielrezeptor aktivieren Agonisten (z. B. Salbutamol) eine Wirkung, während Antagonisten (z. B. Betablocker, Naloxon) den Rezeptor gezielt blockieren.`,
    },
  };

  /* ============================================================================
     STUFE 6: PRÄVENTION, DIAGNOSTIK & NOTFALLMEDIZIN (smed-st6 · smed-l21..24)
     ============================================================================ */

  const s6: Stage = {
    id: 'smed-st6',
    name: 'Stufe 6: Prävention, Diagnostik & Notfallmedizin',
    goal: 'Zentrale Blut- und Laborwerte sicher einordnen, die Entstehung häufiger Volkskrankheiten durchschauen, evidenzbasierte Präventionshebel anwenden und bei medizinischen Notfällen strukturiert und lebensrettend handeln.',
    sheet: `# Medizin Stufe 6 – Spickzettel: Prävention, Diagnostik & Notfallmedizin

> **Wichtiger Hinweis:** Alle Inhalte dienen der medizinischen Bildung und Gesundheitskompetenz — sie ersetzen keine ärztliche Diagnose. Bei lebensbedrohlichen Notfällen gilt in ganz Europa sofort **Notruf 112**!

- **Blutbild & Basis-Laborwerte (Orientierungswerte, laborabhängig!):**
  - **Erythrozyten & Hämoglobin (Hb):** Sauerstofftransport (Norm Hb ca. Frauen $12\\text{–}16\\,\\text{g/dL}$, Männer $14\\text{–}18\\,\\text{g/dL}$). Erniedrigt → **Anämie** (Blutarmut).
  - **Leukozyten:** Immunzellen (ca. $4.000\\text{–}10.000/\\mu\\text{L}$). Erhöht (Leukozytose) oft bei Infektionen/Entzündungen.
  - **Thrombozyten:** Blutplättchen für die Gerinnung (ca. $150.000\\text{–}400.000/\\mu\\text{L}$). Stark erniedrigt → Blutungsneigung.
  - **CRP (C-reaktives Protein):** Sensitiver Entzündungsmarker aus der Leber (Norm meist $< 5\\,\\text{mg/L}$); steigt v. a. bei bakteriellen Infekten rasch an.
  - **Blutzucker & HbA1c:** Nüchternglukose normal $< 100\\,\\text{mg/dL}$ ($< 5{,}6\\,\\text{mmol/L}$). **HbA1c** = Langzeitblutzucker der letzten **8–12 Wochen** (normal $< 5{,}7\\,\\%$; Diabetes ab $\\ge 6{,}5\\,\\%$).
  - **Kreatinin & eGFR:** Abbauprodukt des Muskelstoffwechsels → Marker der **Nierenfunktion** (Kreatinin↑ / eGFR↓ = verminderte Filterleistung).
  - **Leberwerte (Transaminasen):** **GPT (ALT)** ist besonders **leberspezifisch**; **GOT (AST)** kommt in Leber, Herz- und Skelettmuskulatur vor.
- **Volkskrankheiten:**
  - **Bluthochdruck ($\\ge 140/90\\,\\text{mmHg}$) & Arteriosklerose:** Stiller Gefäßschaden → Endothelverletzung + LDL-Einlagerung + Entzündung → Plaques, Herzinfarkt & Schlaganfall.
  - **Diabetes Typ 1 vs. Typ 2:** Typ 1 = autoimmuner **absoluter Insulinmangel** (meist jung, sofort insulinpflichtig); Typ 2 = **Insulinresistenz** + relativer Mangel (Lebensstil, Genetik, Bewegung & Ernährung extrem wirksam).
  - **Allergie vs. Autoimmun:** Allergie = Überreaktion auf harmlosen **Fremdstoff** (Pollen, Erdnuss); Autoimmun = Angriff auf **körpereigenes Gewebe**.
  - **Krebs-Grundmechanismus:** Anhäufung von DNA-Mutationen in Wachstums- (**Proto-Onkogene**) und Bremsgenen (**Tumorsuppressorgene** wie p53) → unkontrollierte Zellteilung, Gewebeinvasion & mögliche Metastasierung.
- **Evidenzbasierte Prävention:**
  - **Schlaf:** 7–9 h für Erwachsene in ca. 90-Minuten-Zyklen (Tiefschlaf N3 = körperliche Regeneration, REM = Gedächtnis & Emotionen); Morgenlicht stabilisiert den zirkadianen Taktgeber.
  - **Bewegung (WHO):** Mindestens **150–300 min/Woche** moderate Ausdauer (oder 75–150 min intensiv) plus **2×/Woche Krafttraining**.
  - **Ernährung & Stress:** Ballaststoffreich, überwiegend pflanzlich/mediterran, ausreichend Protein & ungesättigte Fettsäuren; chronische Stresslast aktiv begrenzen.
- **Erste Hilfe & Notfälle (Notruf 112!):**
  - **ABCDE:** **A**irway, **B**reathing, **C**irculation, **D**isability, **E**xposure.
  - **Bewusstlos + normale Atmung:** **Stabile Seitenlage** + Atmung ständig prüfen + 112.
  - **Bewusstlos + KEINE normale Atmung (oder Schnappatmung):** Sofort **112**, **AED** holen lassen, **Herzdruckmassage 30:2** (100–120/min, 5–6 cm tief, Brustmitte — ohne Unterbrechung!).
  - **Schlaganfall (FAST):** **F**ace (hängender Mundwinkel), **A**rms (Absinken eines Arms), **S**peech (verwaschene Sprache), **T**ime (**sofort 112** — „Time is Brain!“).
  - **Herzinfarkt:** Starkes Druck-/Engegefühl hinter dem Brustbein (> 5 min), evtl. Ausstrahlung in Arm/Kiefer/Oberbauch, Kaltschweiß, Atemnot → **sofort 112**, Oberkörper hoch, Ruhe!
  - **Anaphylaxie:** Atemnot, Schwellung im Hals, Schwindel/Kreislaufabfall nach Allergen → **sofort 112** + **Adrenalin-Autoinjektor intramuskulär (seitlicher Oberschenkel)**.`,
    lessons: [
      /* ---------- Lektion 21 ---------- */
      {
        id: 'smed-l21',
        title: 'Blutbild & Laborwerte lesen',
        goal: 'Erythrozyten/Hb, Leukozyten, Thrombozyten, CRP, Blutzucker/HbA1c, Kreatinin und die Leberwerte GOT/GPT richtig zuordnen und Fallstricke isolierter Einzelwerte vermeiden.',
        set: makeSet('smed-l21-set', now, {
          kind: 'general',
          topic: 'Blutbild & Laborwerte lesen',
          intro: 'Ein Laborausdruck voller Abkürzungen wie Hb, CRP, HbA1c, Kreatinin und GPT wirkt oft einschüchternd — dabei erzählen wenige Schlüsselwerte eine erstaunlich klare Geschichte über Blut, Stoffwechsel und Organe.',
          style: 'discovery',
          format: 'detective',
          mission: {
            title: 'Laborbogen-Check: Was verrät das Blut?',
            role: 'Diagnostik-Analyst:in',
            setting: 'Eine Patientin erhält ihren Routine-Laborbefund vor dem Arztgespräch und fragt sich, was die markierten Abkürzungen bedeuten.',
            goal: 'Ordne die wichtigsten Blutbild-, Entzündungs-, Stoffwechsel- und Organwerte sicher zu — und bleib dabei kritisch gegenüber vorschnellen Schlüssen.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Reicht ein einziger normaler Nüchternblutzucker, um den Zuckerverlauf der letzten Monate zu beurteilen?',
            text: 'Wenn jemand am Abend vor der Blutabnahme streng fastet, kann der morgendliche Blutzucker halbwegs normal aussehen — selbst wenn die Werte Wochen zuvor oft stark erhöht waren. Welcher Laborwert schaut 8 bis 12 Wochen zurück?',
            analogy: 'Der Nüchternblutzucker ist ein Schnappschuss einer einzigen Sekunde; der Langzeitwert ist das Wettertagebuch der letzten drei Monate.',
            check: {
              type: 'choice',
              q: 'Welcher Laborwert spiegelt den durchschnittlichen Blutzucker der letzten 8–12 Wochen wider?',
              options: ['HbA1c (verzuckertes Hämoglobin)', 'Kreatinin', 'CRP'],
              correct: 0,
              why: 'Genau! Da rote Blutkörperchen ca. 120 Tage leben, misst **HbA1c** zuverlässig die mittlere Blutzuckerbelastung der letzten 8–12 Wochen.',
            },
          },
          glossary: [
            { term: 'Hämoglobin (Hb)', def: 'Eisenhaltiger roter Blutfarbstoff in Erythrozyten für den Sauerstofftransport — erniedrigtes Hb definiert eine Anämie.' },
            { term: 'CRP (C-reaktives Protein)', def: 'Akute-Phase-Protein aus der Leber, das bei Entzündungen und v. a. bakteriellen Infektionen binnen Stunden stark ansteigt.' },
            { term: 'HbA1c', def: 'Anteil verzuckerten Hämoglobins in % — zeigt den mittleren Blutzucker der letzten 8–12 Wochen (Diabetes-Schwelle ≥ 6,5 %).' },
            { term: 'Kreatinin / eGFR', def: 'Muskel-Abbauprodukt im Blut, das über die Nieren gefiltert wird; daraus berechnet sich die geschätzte Filterleistung (eGFR).' },
            { term: 'GOT (AST) & GPT (ALT)', def: 'Transaminasen (Enzyme) aus Leberzellen; GPT (ALT) ist besonders leberspezifisch, GOT (AST) steckt auch in Herz- und Skelettmuskeln.' },
          ],
          bites: [
            {
              title: 'Das kleine Blutbild: Erythrozyten/Hb, Leukozyten & Thrombozyten',
              text: 'Ein **kleines Blutbild** prüft die drei großen Blutzell-Familien aus dem Knochenmark:\n- **Erythrozyten & Hämoglobin (Hb):** Transportieren Sauerstoff von der Lunge zu jeder Zelle (grobe Orientierung Hb: Frauen ca. $12\\text{–}16\\,\\text{g/dL}$, Männer ca. $14\\text{–}18\\,\\text{g/dL}$). Ein erniedrigtes Hb nennt man **Anämie** (Blutarmut, z. B. durch Eisen- oder Vitamin-$\\text{B}_{12}$-Mangel → Müdigkeit, Blässe, Belastungsatemnot).\n- **Leukozyten (weiße Blutkörperchen):** Unsere Immunpolizei (Norm ca. $4.000\\text{–}10.000/\\mu\\text{L}$). Ein Anstieg (**Leukozytose**) deutet häufig auf Infektionen oder Entzündungen hin.\n- **Thrombozyten (Blutplättchen):** Dichten Gefäßverletzungen ab (Norm ca. $150.000\\text{–}400.000/\\mu\\text{L}$). Stark erniedrigte Werte erhöhen die Blutungsneigung (z. B. blaue Flecken, Nasenbluten).',
              analogy: 'Im Blut-Verkehrsnetz sind Erythrozyten die Sauerstoff-Lkw, Leukozyten die Polizei-Einsatzwagen und Thrombozyten der rasche Straßendienst zum Flicken von Löchern.',
              takeaway: 'Hb/Erythrozyten = Sauerstofftransport (Anämie) · Leukozyten = Immunabwehr · Thrombozyten = Blutstillung.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Eine Patientin fühlt sich seit Wochen extrem schlapp, blass und kommt beim Treppensteigen rasch außer Atem. Ihr Hb liegt bei 9,4 g/dL. Worauf weist das hin?',
                options: [
                  'Auf eine Anämie (Blutarmut) — die Ursache (z. B. Eisenmangel) sollte ärztlich geklärt werden',
                  'Auf einen akuten Überschuss an Blutplättchen',
                  'Auf eine normale sportliche Anpassung',
                ],
                correct: 0,
                why: 'Genau! Mit einem Hb von 9,4 g/dL steht den Muskeln und Organen deutlich weniger Sauerstoff zur Verfügung.',
              },
            },
            {
              title: 'Entzündung & Blutzucker: CRP, Nüchternglukose & HbA1c',
              text: 'Zwei der häufigsten Zusatzwerte im Hausarztlabor betreffen Entzündung und Zuckerstoffwechsel:\n- **CRP (C-reaktives Protein):** Wird bei Entzündungsreizen (IL-6) in der **Leber** gebildet (Norm meist $< 5\\,\\text{mg/L}$). Es steigt innerhalb von 6–24 Stunden stark an — besonders ausgeprägt bei **bakteriellen Infektionen** (z. B. Pneumonie), aber auch bei Rheumaschüben oder nach Operationen. Wichtig: CRP zeigt *dass* eine Entzündung vorliegt, nicht allein *wo*!\n- **Blutzucker & HbA1c:** Die **Nüchternglukose** (normal $< 100\\,\\text{mg/dL}$ bzw. $< 5{,}6\\,\\text{mmol/L}$) liefert eine Momentaufnahme. Das **HbA1c** misst, wie viel Glukose sich in den letzten **8–12 Wochen** an das Hämoglobin geheftet hat: **$< 5{,}7\\,\\%$** gilt als normal, **$5{,}7\\text{–}6{,}4\\,\\%$** als Vorstufe (Prädiabetes) und **$\\ge 6{,}5\\,\\%$** als Leitlinien-Grenze für einen manifesten Diabetes mellitus.',
              analogy: 'CRP ist der Feuermelder im Gebäude — er schlägt zuverlässig Alarm, doch erst die ärztliche Untersuchung zeigt, in welchem Zimmer das Feuer brennt.',
              takeaway: 'CRP = schneller, unspezifischer Entzündungsmarker aus der Leber; HbA1c = 8–12-Wochen-Gedächtnis des Blutzuckers (Diabetes ab ≥ 6,5 %).',
              figure: 2,
              check: {
                type: 'tf',
                statement: 'Ein stark erhöhtes CRP beweist allein ohne körperliche Untersuchung bereits eindeutig, welches Organ entzündet ist.',
                answer: false,
                why: 'Falsch! CRP ist ein sensitiver, aber **unspezifischer** Entzündungsmarker — erst Beschwerden, Untersuchung und ggf. Bildgebung zeigen den Ort der Entzündung.',
              },
            },
            {
              title: 'Niere & Leber im Labor: Kreatinin/eGFR sowie GOT & GPT',
              text: 'Für unsere beiden großen Entgiftungs- und Filterorgane schaut man gezielt auf diese Marker:\n- **Niere — Kreatinin & eGFR:** **Kreatinin** entsteht kontinuierlich im Muskelstoffwechsel und wird über die Nieren ausgeschieden. Lässt die Nierenleistung nach, staut sich Kreatinin im Blut an — allerdings steigt es oft erst messbar, wenn bereits ein erheblicher Teil der Filterleistung verloren ist! Deshalb berechnen Labore zusätzlich die **eGFR** (geschätzte glomeruläre Filtrationsrate aus Kreatinin, Alter und Geschlecht).\n- **Leber — GOT (AST) & GPT (ALT):** Beide Enzyme sitzen im Inneren von Zellen; werden Leberzellen geschädigt (z. B. Fettleber, Virushepatitis, Alkohol, Medikamente), treten sie ins Blut über. Merke: **GPT (ALT)** ist weitgehend **leberspezifisch**, während **GOT (AST)** auch reichlich in **Herz- und Skelettmuskeln** vorkommt (steigt z. B. auch nach extremem Kraftsport oder Herzinfarkt!).',
              pitfall: 'Referenzbereiche umfassen statistisch die mittleren **95 %** gesunder Menschen — das heißt: Etwa 5 % völlig Gesunder liegen bei einem einzelnen Wert minimal außerhalb! Deshalb bewertet man Laborwerte **immer im Verlauf und zusammen mit den Beschwerden**.',
              takeaway: 'Kreatinin/eGFR spiegeln die Nierenfilterleistung wider; GPT (ALT) ist der spezifischere Leberzellmarker, GOT (AST) stammt auch aus Muskeln.',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Nach einem ungewohnten Marathonlauf ist bei einem gesunden Läufer die GOT (AST) leicht erhöht, während GPT (ALT) völlig normal bleibt. Was ist eine plausible Erklärung?',
                options: [
                  'GOT (AST) kommt auch in der Skelettmuskulatur vor und kann nach starker Muskelbelastung ansteigen, während GPT (ALT) leberspezifischer ist',
                  'Die Leber produziert beim Laufen gar keine Enzyme mehr',
                  'GOT ist ein reiner Nierenmarker',
                ],
                correct: 0,
                why: 'Genau! Deshalb schaut man bei Leberfragen immer auf GPT (ALT) und das Muster mehrerer Werte zusammen (z. B. mit Gamma-GT und Bilirubin).',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Werte aus kleinem Blutbild und Basis-Labor im kompakten Überblick.',
              diagram: {
                type: 'table',
                title: 'Basis-Laborwerte auf einen Blick',
                headers: ['Parameter', 'Organ / System', 'Typische Aussage bei Abweichung'],
                rows: [
                  ['Hämoglobin (Hb)', 'Erythrozyten', 'Niedrig → Anämie (O₂-Mangel)'],
                  ['Leukozyten', 'Immunsystem', 'Hoch → Infekt / Entzündung'],
                  ['Thrombozyten', 'Blutgerinnung', 'Stark niedrig → Blutungsrisiko'],
                  ['CRP', 'Leber / Abwehr', 'Hoch → akute Entzündung / Infekt'],
                  ['HbA1c', 'Glukose-Langzeit', '≥ 6,5 % → Diabetes mellitus'],
                  ['Kreatinin / eGFR', 'Nieren', 'Kreatinin↑ / eGFR↓ → Nierenschwäche'],
                  ['GPT (ALT) / GOT', 'Leber (+ Muskel)', 'Hoch → Zellschaden (GPT spezifischer)'],
                ],
              },
            },
            {
              caption: 'Organ-Zuordnung typischer Laborwerte — besonders Leber (CRP, GPT/ALT) und Nieren (Kreatinin/eGFR).',
              diagram: {
                type: 'preset',
                preset: 'anatomie',
                title: 'Organe & ihre wichtigsten Labor-Spiegel',
              },
            },
            {
              caption: 'Orientierungsskala für den Langzeitblutzucker HbA1c (in %) nach Leitlinien.',
              diagram: {
                type: 'numberline',
                title: 'HbA1c-Orientierung (Langzeitblutzucker)',
                min: 4,
                max: 10,
                unit: '%',
                marks: [
                  { value: 5.2, label: 'Normal (< 5,7 %)' },
                  { value: 6.0, label: 'Prädiabetes' },
                  { value: 6.5, label: 'Diabetes-Schwelle' },
                  { value: 8.5, label: 'Stark erhöht' },
                ],
                ranges: [
                  { from: 4, to: 5.7, label: 'Normbereich' },
                  { from: 5.7, to: 6.5, label: 'Risikobereich' },
                  { from: 6.5, to: 10, label: 'Diabetes mellitus' },
                ],
              },
            },
          ],
          example: {
            problem: 'Ein 52-jähriger Mann kommt zur Routine-Vorsorge ohne akute Infektzeichen. Im Labor fällt auf: **Hb = 15,2 g/dL** (normal), **Leukozyten = 6.400/µL** (normal), **CRP = 2 mg/L** (normal), **Kreatinin = 0,9 mg/dL** (normal), aber **HbA1c = 6,9 %** und **GPT (ALT) = 78 U/L** (erhöht, Norm < 50). Wie liest man diesen Bogen systematisch?',
            steps: [
              'Blutbild & Entzündung prüfen: Hb, Leukozyten und CRP sind unauffällig → keine akute Infektion und keine Anämie.',
              'Nierenfunktion prüfen: Kreatinin im Normbereich → kein unmittelbarer Hinweis auf Nierenfilterstörung.',
              'Stoffwechsel-Signal erkennen: Ein **HbA1c von 6,9 %** liegt über der Diabetes-Schwelle von $6{,}5\\,\\%$ → starker Hinweis auf einen neu entdeckten **Diabetes mellitus (meist Typ 2)**, der ärztlich bestätigt werden muss.',
              'Leber-Signal verknüpfen: Das leberspezifische Enzym **GPT (ALT)** ist erhöht — häufig begleitet eine Stoffwechselstörung eine **metabolische Fettleber (MASLD)**; der Arzt wird Ultraschall, weitere Leberwerte und Blutfette prüfen.',
            ],
            answer: 'Blutbild, Entzündung und Niere sind unauffällig; auffällig sind HbA1c (≥ 6,5 %, Diabetes-Verdacht) und GPT (Leberzellbelastung, z. B. Fettleber) → gezielte ärztliche Abklärung!',
            checkpoint: {
              afterStep: 2,
              question: 'Warum reicht der Hinweis „Blutzucker beim nächsten Mal abends weglassen“ bei einem HbA1c von 6,9 % nicht aus?',
              options: [
                'Weil HbA1c den Durchschnitt der letzten 8–12 Wochen abbildet und nicht durch eine einzelne Mahlzeit am Vortag verfälscht wird',
                'Weil HbA1c nur die Nierenfunktion misst',
              ],
              correct: 0,
              explain: 'Genau! Der HbA1c-Wert ist robust gegenüber kurzfristigen Schwankungen am Vorabend.',
            },
            whatIf: {
              question: 'Was würde ein plötzlich stark erhöhter CRP-Wert (z. B. 140 mg/L) zusammen mit Leukozyten von 17.500/µL und Fieber bedeuten?',
              answer: 'Das typische Muster einer akuten, oft bakteriellen Entzündung oder Infektion (z. B. Lungen- oder Nierenbeckenentzündung), die rasch ärztlich untersucht werden muss.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'hotspot',
              afterBite: 2,
              prompt: 'Ein Laborbefund zeigt ein deutlich erhöhtes **Kreatinin** und eine erniedrigte **eGFR**. Klicke auf das Organ, dessen Filterleistung hier geprüft wird.',
              diagram: {
                type: 'preset',
                preset: 'anatomie',
                title: 'Laborwert-Zuordnung: Kreatinin & eGFR',
              },
              targetId: 'nieren',
              hints: ['Gesucht sind die beiden bohnenförmigen Blutfilter im unteren Rückenbereich.'],
              explain: 'Die **Nieren** filtern Kreatinin aus dem Blut — steigt Kreatinin an, sinkt die eGFR.',
            },
            {
              type: 'hotspot',
              afterBite: 2,
              prompt: 'Klicke auf das zentrale Stoffwechselorgan, das das Akute-Phase-Protein **CRP** bildet und bei Zellschädigung besonders spezifisch das Enzym **GPT (ALT)** freisetzt.',
              diagram: {
                type: 'preset',
                preset: 'anatomie',
                title: 'Laborwert-Zuordnung: CRP & GPT (ALT)',
              },
              targetId: 'leber',
              hints: ['Es liegt im rechten Oberbauch unterhalb des Zwerchfells.'],
              explain: 'Die **Leber** produziert CRP bei Entzündungsreizen und enthält besonders viel GPT (ALT).',
            },
            {
              type: 'connect',
              afterBite: 1,
              prompt: 'Verbinde jeden Laborparameter mit seiner wichtigsten medizinischen Aussage.',
              nodes: [
                { id: 'hb', label: 'Hämoglobin (Hb) ↓', role: 'Laborwert' },
                { id: 'thrombo', label: 'Thrombozyten ↓↓', role: 'Laborwert' },
                { id: 'crp', label: 'CRP ↑↑', role: 'Laborwert' },
                { id: 'hba1c', label: 'HbA1c ≥ 6,5 %', role: 'Laborwert' },
                { id: 'anaemie', label: 'Anämie (verminderter O₂-Transport)', role: 'Bedeutung' },
                { id: 'blutung', label: 'Erhöhte Blutungsneigung', role: 'Bedeutung' },
                { id: 'entz', label: 'Akute Entzündung / oft bakterieller Infekt', role: 'Bedeutung' },
                { id: 'diab', label: 'Hinweis auf Diabetes mellitus (8–12 Wochen)', role: 'Bedeutung' },
              ],
              edgeKinds: [{ id: 'weist', label: 'weist hin auf', tone: 'blue' }],
              expected: [
                { from: 'hb', to: 'anaemie', kind: 'weist' },
                { from: 'thrombo', to: 'blutung', kind: 'weist' },
                { from: 'crp', to: 'entz', kind: 'weist' },
                { from: 'hba1c', to: 'diab', kind: 'weist' },
              ],
              hints: ['Hb = Sauerstoff/Anämie; Thrombozyten = Gerinnung; CRP = Entzündung; HbA1c = Langzeitzucker.'],
              explain: 'Mit diesen vier Zuordnungen entschlüsselst du bereits die wichtigsten Signale eines Standard-Laborbogens.',
            },
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Ab welchem **HbA1c-Wert** (in %) liegt laut medizinischen Leitlinien ein manifester Diabetes mellitus vor?',
              min: 4,
              max: 10,
              step: 0.1,
              unit: '%',
              answer: 6.5,
              tolerance: 0.2,
              hints: ['Normal ist unter 5,7 %; zwischen 5,7 % und 6,4 % liegt der Prädiabetes-Bereich.'],
              explain: 'Ein HbA1c von ≥ 6,5 % (48 mmol/mol) gilt als diagnostischer Grenzwert für Diabetes mellitus.',
            },
            {
              type: 'spotError',
              prompt: 'Boss-Check Laborkompetenz: Finde den typischen Denkfehler beim Lesen eines Laborausdrucks.',
              steps: [
                'Referenzbereiche auf Laborbögen decken üblicherweise die mittleren 95 % einer gesunden Vergleichsgruppe ab.',
                'Laborwerte sollten stets im Zusammenhang mit Beschwerden, Medikamenten und Vorwerten ärztlich eingeordnet werden.',
                'Liegt ein einzelner Wert minimal (z. B. 1 %) außerhalb des Referenzbereichs, beweist das sofort eine schwere chronische Organerkrankung.',
                'Bei auffälligen Leberwerten unterscheidet man u. a. die leberspezifischere GPT (ALT) von der auch im Muskel vorkommenden GOT (AST).',
              ],
              errorIndex: 2,
              fixes: [
                'Ein einzelner grenzwertiger Ausreißer kann bei 5 % Gesunder rein statistisch oder vorübergehend auftreten (z. B. Sport, Flüssigkeit) — entscheidend sind Gesamtbild, Klinik und Verlaufskontrolle.',
                'Referenzbereiche sind für alle Menschen weltweit ohne Alter oder Geschlecht immer identisch.',
                'CRP wird ausschließlich in den roten Blutkörperchen gebildet.',
              ],
              correctFix: 0,
              hints: ['Was bedeutet es statistisch, wenn ein Referenzbereich nur 95 % aller Gesunden einschließt?'],
              explain: 'Ein einzelner minimaler Ausreißer macht noch keine Krankheit — Panik vor einem roten Sternchen auf dem Laborblatt ist oft unbegründet, aber ein ruhiges Arztgespräch schafft Klarheit.',
            },
          ],
        }),
      },

      /* ---------- Lektion 22 ---------- */
      {
        id: 'smed-l22',
        title: 'Volkskrankheiten verstehen',
        goal: 'Die Pathomechanismen von Arteriosklerose & Bluthochdruck, Diabetes Typ 1 vs. Typ 2, Allergien vs. Autoimmunerkrankungen sowie die Grundprinzipien der Krebsentstehung klar unterscheiden.',
        set: makeSet('smed-l22-set', now, {
          kind: 'general',
          topic: 'Volkskrankheiten verstehen',
          intro: 'Herz-Kreislauf-Erkrankungen, Diabetes, Allergien, Autoimmunerkrankungen und Krebs prägen die moderne Medizin. Wer ihre Grundmechanismen kennt, versteht sowohl Prävention als auch Therapien deutlich besser.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Krankheitsmechanismen hinter den großen Volkskrankheiten',
            role: 'Gesundheits-Aufklärer:in',
            setting: 'Rund um Bluthochdruck, Diabetes und Krebs kursieren zahllose Mythen — von „hohen Blutdruck spürt man doch!“ bis „Typ 1 und Typ 2 sind dasselbe“.',
            goal: 'Trenne die zugrunde liegenden biologischen Mechanismen präzise und entlarve typische Fehlannahmen.',
          },
          glossary: [
            { term: 'Arteriosklerose', def: 'Chronisch-entzündliche Gefäßveränderung der Arterien: Endothelschaden + LDL-Cholesterin-Einlagerung → Plaques, Engstellen und Thrombosegefahr.' },
            { term: 'Arterielle Hypertonie', def: 'Dauerhaft erhöhter Blutdruck (in der Praxis ab ≥ 140/90 mmHg) — oft lange symptomlos („Silent Killer“), Hauptrisiko für Schlaganfall & Herzinfarkt.' },
            { term: 'Insulinresistenz', def: 'Körperzellen (Muskel, Leber, Fett) reagieren abgeschwächt auf Insulin — der Schlüsselmechanismus bei Diabetes mellitus Typ 2.' },
            { term: 'Allergie vs. Autoimmun', def: 'Allergie = fehlgeleitete Immunreaktion auf harmlose Fremdstoffe (Allergene); Autoimmun = Verlust der Selbsttoleranz gegen eigenes Gewebe.' },
            { term: 'Tumorsuppressorgen (z. B. p53)', def: '„Zellteilungs-Bremse“ in der DNA, die beschädigte Zellen repariert oder in den programmierten Zelltod (Apoptose) schickt.' },
          ],
          bites: [
            {
              title: 'Bluthochdruck & Arteriosklerose: Wenn Arterien unter Dauerdruck geraten',
              text: 'Herz-Kreislauf-Erkrankungen sind weltweit die häufigste Todesursache — ihr Motor ist das Zusammenspiel aus **Bluthochdruck (Hypertonie, ab $\\ge 140/90\\,\\text{mmHg}$)** und **Arteriosklerose**. Hoher Druck, Rauchen, hoher Blutzucker und erhöhtes **LDL-Cholesterin** verletzen die empfindliche Gefäßinnenwand (**Endothel**) der **Arterien**. In die winzigen Risse dringen LDL-Partikel ein, lösen eine chronische Entzündung aus, Fresszellen lagern sich an und es wachsen **arteriosklerotische Plaques**. Diese verengen das Gefäß — oder reißen plötzlich auf! Auf einem eingerissenen Plaque bildet sich binnen Sekunden ein **Blutgerinnsel (Thrombus)**, das eine Herzkranzarterie (**Herzinfarkt**) oder Hirnarterie (**Schlaganfall**) komplett verschließt.',
              analogy: 'Wie eine Hochdruck-Wasserleitung, in deren Wand sich Rost und Kalk festsetzen: Jahrelang merkt man nichts — bis ein Stück abbricht und das Rohr schlagartig verstopft.',
              contrast: {
                myth: '„Wenn mein Blutdruck gefährlich hoch wäre, würde ich das an Kopfschmerzen oder Schwindel merken.“',
                reality: 'Falsch! Bluthochdruck verursacht über Jahre meist **überhaupt keine Beschwerden** („Silent Killer“). Nur regelmäßiges Messen deckt ihn rechtzeitig auf!',
                why: 'Bereits eine dauerhafte Senkung des systolischen Blutdrucks um $10\\,\\text{mmHg}$ reduziert das Risiko für Schlaganfälle und Herzinfarkte erheblich.',
              },
              takeaway: 'Bluthochdruck schädigt still das Endothel der Arterien; Plaques + plötzlicher Thrombus führen zu Herzinfarkt und Schlaganfall.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was löst bei einer fortgeschrittenen Arteriosklerose der Herzkranzgefäße typischerweise den akuten Herzinfarkt aus?',
                options: [
                  'Ein Plaque reißt auf, und ein darauf entstehendes Blutgerinnsel (Thrombus) verschließt die Arterie plötzlich',
                  'Die Venen im Bein erweitern sich kurzfristig',
                  'Der Blutdruck fällt im Schlaf auf 110/70 mmHg ab',
                ],
                correct: 0,
                why: 'Genau! Die Kombination aus Plaqueruptur und akutem Blutgerinnsel unterbricht die Sauerstoffzufuhr zum Herzmuskel.',
              },
            },
            {
              title: 'Diabetes Typ 1 vs. Typ 2 — sowie Allergien vs. Autoimmunerkrankungen',
              text: 'Zwei Begriffspaare werden im Alltag extrem oft verwechselt:\n1. **Diabetes mellitus Typ 1 vs. Typ 2:** Bei **Typ 1** zerstört das eigene Immunsystem die insulinproduzierenden Beta-Zellen der Bauchspeicheldrüse → **absoluter Insulinmangel** (meist Beginn im Kindes-/Jugendalter, lebenslange Insulintherapie zwingend, nicht durch Ernährung „verschuldet“!). Bei **Typ 2** (> 90 % aller Fälle) reagieren Muskel-, Leber- und Fettzellen zunehmend träge auf Insulin (**Insulinresistenz**); erst später erschöpft sich die Bauchspeicheldrüse. Bewegung, Gewichtsmanagement und Ernährung verbessern die Insulinsensitivität oft dramatisch!\n2. **Allergie vs. Autoimmunerkrankung:** Beide sind Fehlsteuerungen des Immunsystems — doch bei einer **Allergie** überreagiert es gegen harmlose **Fremdstoffe** (Pollen, Hausstaub, Erdnüsse; oft IgE + Histamin), während es bei einer **Autoimmunerkrankung** (z. B. Typ-1-Diabetes, Rheumatoide Arthritis, Multiple Sklerose, Hashimoto) fälschlich **körpereigenes Gewebe** angreift.',
              analogy: 'Bei der Allergie schießt der Wachhund auf den harmlosen Postboten (Fremdstoff); bei der Autoimmunerkrankung greift er versehentlich das eigene Haus an (Selbstgewebe).',
              takeaway: 'Typ 1 = autoimmuner Insulinmangel; Typ 2 = Insulinresistenz. Allergie = gegen Fremdstoffe; Autoimmun = gegen eigenes Gewebe.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Diabetes mellitus Typ 1 entsteht durch einen autoimmunen Verlust der eigenen Insulinproduktion und ist nicht durch „zu viel Zuckeressen“ verursacht.',
                answer: true,
                why: 'Absolut richtig — diese saubere Trennung ist medizinisch und auch im empathischen Umgang mit Betroffenen enorm wichtig.',
              },
            },
            {
              title: 'Krebs-Grundmechanismen: Wenn Gaspedal und Bremse der Zellteilung versagen',
              text: 'Unser Körper ersetzt täglich Milliarden Zellen unter strengster genetischer Kontrolle. **Krebs (maligner Tumor)** entsteht meist über viele Jahre, wenn sich in derselben Zelllinie mehrere **DNA-Mutationen** ansammeln (durch zufällige Kopierfehler, UV-Strahlung, Tabakrauch, chronische Entzündungen oder bestimmte Viren wie HPV):\n- **Proto-Onkogene („Gaspedal“):** Steuern normalerweise kontrolliertes Zellwachstum — mutieren sie zu **Onkogenen**, klemmt das Gaspedal dauerhaft.\n- **Tumorsuppressorgene („Bremse“, z. B. p53):** Stoppen geschädigte Zellen zur DNA-Reparatur oder leiten den programmierten Zelltod (**Apoptose**) ein — fallen sie aus, teilen sich defekte Zellen ungebremst weiter.\nAnders als **gutartige (benigne)** Tumoren wachsen **bösartige (maligne)** Tumoren zerstörend ins Nachbargewebe ein und können über Blut- oder Lymphbahnen Tochtergeschwülste (**Metastasen**) bilden. Früherkennung und Prävention (Nichtrauchen, UV-Schutz, HPV-/Hepatitis-B-Impfung, Bewegung) senken das Risiko nachweislich stark!',
              analogy: 'Ein Auto gerät erst außer Kontrolle, wenn gleichzeitig das Gaspedal klemmt (Onkogen) UND die Bremsen versagen (Ausfall von Tumorsuppressorgenen wie p53).',
              takeaway: 'Krebs entsteht durch mehrstufige DNA-Mutationen in Wachstums- (Onkogene) und Bremsgenen (Tumorsuppressorgene); Nichtrauchen, Impfungen & Früherkennung sind wirksamster Schutz.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Welche Aufgabe hat das berühmte Tumorsuppressorgen **p53** („Wächter des Genoms“) in einer gesunden Körperzelle?',
                options: [
                  'Es stoppt die Zellteilung bei DNA-Schäden, aktiviert Reparaturmechanismen oder leitet bei irreparablen Schäden die Apoptose (Zelltod) ein',
                  'Es beschleunigt die Zellteilung, damit Mutationen schneller weitergegeben werden',
                  'Es bildet Antikörper gegen Pollen',
                ],
                correct: 0,
                why: 'Genau! Deshalb spielt ein Funktionsverlust von p53 bei sehr vielen menschlichen Krebserkrankungen eine zentrale Rolle.',
              },
            },
          ],
          figures: [
            {
              caption: 'Arterien tragen sauerstoffreiches Blut unter hohem Druck — genau in ihren Wänden entstehen arteriosklerotische Plaques.',
              diagram: {
                type: 'preset',
                preset: 'blutkreislauf',
                title: 'Blutkreislauf & arterielle Belastung',
              },
            },
            {
              caption: 'Diabetes mellitus Typ 1 und Typ 2: Zwei grundverschiedene Entstehungswege mit unterschiedlichem Behandlungsbeginn.',
              diagram: {
                type: 'compare',
                title: 'Diabetes Typ 1 vs. Typ 2',
                columns: [
                  {
                    title: 'Diabetes Typ 1',
                    items: [
                      'Autoimmune Zerstörung der Beta-Zellen',
                      'Absoluter Insulinmangel',
                      'Beginnt oft rasch im Kindes-/Jugendalter',
                      'Lebenslange Insulintherapie zwingend',
                    ],
                  },
                  {
                    title: 'Diabetes Typ 2',
                    items: [
                      'Insulinresistenz der Zielzellen',
                      'Anfangs oft sogar viel Insulin, später Erschöpfung',
                      'Entwickelt sich meist schleichend über Jahre',
                      'Basis: Bewegung, Ernährung + ggf. Medikamente',
                    ],
                  },
                ],
              },
            },
            {
              caption: 'Die DNA-Doppelhelix als Bauplan: Mehrfache Mutationen in Wachstums- und Bremsgenen können zur unkontrollierten Zellteilung führen.',
              diagram: {
                type: 'preset',
                preset: 'dna',
                title: 'DNA-Code, Mutationen & Zellkontrolle',
              },
            },
          ],
          example: {
            problem: 'Bei einem 58-jährigen Mann wird ein Blutdruck von $156/96\\,\\text{mmHg}$, ein erhöhtes LDL-Cholesterin und ein neu diagnostizierter Typ-2-Diabetes festgestellt. Er raucht 15 Zigaretten am Tag, fühlt sich aber „pudelwohl“. Warum empfehlen Ärzt:innen dennoch sofort eine Behandlung?',
            steps: [
              'Risikofaktoren bündeln: Bluthochdruck, Rauchen, hohes LDL und erhöhter Blutzucker sind die vier stärksten **Treiber der Arteriosklerose** — ihre Wirkung verstärkt sich gegenseitig (multiplikatives Risiko!).',
              '„Silent Killer“-Effekt erklären: Weder Bluthochdruck noch beginnende Plaques oder früher Typ-2-Diabetes tun weh — die Gefäßwand nimmt trotzdem täglich Schaden.',
              'Präventionschance nutzen: Rauchstopp, regelmäßige Bewegung, Ernährungsumstellung und gezielte Blutdruck-/Lipidsenkung stabilisieren Plaques und senken das 10-Jahres-Risiko für Herzinfarkt und Schlaganfall drastisch.',
              'Empathisches Fazit: Behandlung im beschwerdefreien Stadium schützt genau das, was ihm wichtig ist — seine künftige Lebensqualität und Selbstständigkeit.',
            ],
            answer: 'Mehrere stille Risikofaktoren beschleunigen Arteriosklerose gemeinsam, lange bevor Symptome auftreten — frühes Handeln verhindert Herzinfarkt und Schlaganfall.',
            checkpoint: {
              afterStep: 1,
              question: 'Welcher einzelne Lebensstil-Schritt hat bei diesem Patienten den größten sofortigen Gefäßschutz-Effekt?',
              options: [
                'Vollständiger Rauchstopp (in Kombination mit Blutdruck-, Zucker- und Bewegungstherapie)',
                'Blutdruck nur messen, wenn Kopfschmerzen auftreten',
              ],
              correct: 0,
              explain: 'Richtig! Tabakrauch schädigt das Endothel direkt und steigert die Gerinnungsneigung — ein Rauchstopp senkt das Herzinfarktrisiko schon innerhalb von Monaten deutlich.',
            },
            whatIf: {
              question: 'Wie unterscheidet sich das Risiko, wenn zusätzlich eine chronische HPV- oder Hepatitis-B-Infektion verhindert wird?',
              answer: 'Impfungen gegen **HPV** (Gebärmutterhals- u. a. Tumoren) und **Hepatitis B** (Leberkrebs) zählen zu den wirksamsten medizinischen Maßnahmen zur echten Krebsprävention!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'classify',
              afterBite: 1,
              prompt: 'Ordne jede Aussage eindeutig Diabetes Typ 1 oder Diabetes Typ 2 zu.',
              groups: ['Diabetes Typ 1', 'Diabetes Typ 2'],
              items: [
                { text: 'Autoimmunprozess zerstört die insulinbildenden Beta-Zellen', group: 0 },
                { text: 'Beginnt mit Insulinresistenz von Muskel-, Leber- und Fettzellen', group: 1 },
                { text: 'Macht über 90 % aller Diabetesfälle weltweit aus', group: 1 },
                { text: 'Absoluter Insulinmangel — Insulin ist ab Diagnosestellung lebensnotwendig', group: 0 },
                { text: 'Körperliche Aktivität und Gewichtsreduktion verbessern die Insulinsensitivität stark', group: 1 },
                { text: 'Entsteht nicht durch ungesunde Ernährung oder Bewegungsmangel', group: 0 },
              ],
              hints: ['Autoimmun + absoluter Mangel = Typ 1; Resistenz + > 90 % = Typ 2.'],
              explain: 'Trotz des gemeinsamen Namens („erhöhter Blutzucker“) haben Typ 1 und Typ 2 völlig unterschiedliche Ursachen.',
            },
            {
              type: 'hotspot',
              afterBite: 0,
              prompt: 'In welchem Gefäßabschnitt des Blutkreislaufs herrscht hoher Druck und entstehen die typischen arteriosklerotischen Plaques? Klicke ihn in der Grafik an.',
              diagram: {
                type: 'preset',
                preset: 'blutkreislauf',
                title: 'Gefäßsystem: Wo entsteht Arteriosklerose?',
              },
              targetId: 'arterien',
              hints: ['Gesucht sind die Gefäße, die sauerstoffreiches Blut unter hohem Druck vom Herzen wegführen (rot dargestellt).'],
              explain: 'Arteriosklerose betrifft die **Arterien** (z. B. Herzkranz-, Hals- und Beinarterien), weil dort hoher Druck und Scherkräfte auf das Endothel wirken.',
            },
            {
              type: 'cloze',
              afterBite: 2,
              prompt: 'Ergänze die Schlüsselbegriffe zu Immun-Fehlsteuerungen und Zellteilungskontrolle.',
              text: 'Bei einer {{1}} reagiert das Immunsystem übersteigert auf harmlose Fremdstoffe wie Pollen; greift es hingegen eigenes Gewebe an, spricht man von einer {{2}}. In gesunden Zellen bremst ein {{3}} wie p53 die Teilung bei DNA-Schäden.',
              gaps: [
                ['Allergie'],
                ['Autoimmunerkrankung', 'Autoimmunreaktion'],
                ['Tumorsuppressorgen'],
              ],
              distractors: ['Antibiotikum', 'Antigen'],
              hints: ['Fremdstoff = Allergie; eigenes Gewebe = Autoimmunerkrankung; Zell-Bremse = Tumorsuppressorgen.'],
              explain: 'Die exakte Unterscheidung dieser drei Mechanismen schützt vor häufigen medizinischen Verwechslungen.',
            },
            {
              type: 'spotError',
              afterBite: 0,
              prompt: 'Finde die gefährliche Fehlannahme in dieser Aussage zur Vorsorge.',
              steps: [
                'Arterielle Hypertonie liegt bei wiederholten Praxismessungen ab 140/90 mmHg vor.',
                'Rauchen, erhöhtes LDL-Cholesterin und hoher Blutzucker fördern Entzündungen und Plaques in den Arterienwänden.',
                'Solange man keine Kopfschmerzen oder Herzstiche spürt, richtet ein Blutdruck von 165/100 mmHg keinen Schaden an den Gefäßen an.',
                'Gezielte Blutdrucksenkung durch Lebensstil und ggf. Medikamente senkt das Schlaganfallrisiko deutlich.',
              ],
              errorIndex: 2,
              fixes: [
                'Bluthochdruck schädigt Herz, Gehirn, Nieren und Augen jahrelang völlig schmerzfrei („Silent Killer“) — fehlende Symptome bedeuten keine Entwarnung!',
                'Ein Blutdruck von 165/100 mmHg gilt als zu niedrig.',
                'Arteriosklerose entsteht nur in den Lungenbläschen.',
              ],
              correctFix: 0,
              hints: ['Spürt man erhöhten Blutdruck zuverlässig an Symptomen?'],
              explain: 'Genau weil Bluthochdruck meist stumm verläuft, ist gelegentliches Blutdruckmessen eine der einfachsten und wirksamsten Vorsorgemaßnahmen.',
            },
            {
              type: 'multi',
              prompt: 'Boss-Check Volkskrankheiten: Welche Aussagen sind medizinisch richtig? (Wähle alle richtigen)',
              options: [
                'Gutartige (benigne) Tumoren bilden im Gegensatz zu bösartigen (malignen) Tumoren keine Metastasen.',
                'Die HPV-Impfung schützt nachweislich vor bestimmten virusbedingten Krebserkrankungen.',
                'Bei einer Allergie greift das Immunsystem gezielt körpereigene Schilddrüsenzellen an.',
                'Ein akuter Herzinfarkt entsteht meist, wenn ein arteriosklerotischer Plaque einreißt und ein Blutgerinnsel die Herzkranzarterie verschließt.',
              ],
              correct: [0, 1, 3],
              hints: ['Prüfe Aussage 3: Eigene Schilddrüsenzellen = Allergie oder Autoimmunerkrankung?'],
              explain: 'Der Angriff auf eigene Schilddrüsenzellen (Hashimoto) ist eine Autoimmunerkrankung, keine Allergie!',
            },
          ],
        }),
      },

      /* ---------- Lektion 23 ---------- */
      {
        id: 'smed-l23',
        title: 'Evidenzbasierte Prävention',
        goal: 'Schlafarchitektur & Zirkadianik, evidenzbasierte Bewegungsempfehlungen (WHO), Grundlagen von Makro- und Mikronährstoffen sowie Stressbiologie praktisch anwenden.',
        set: makeSet('smed-l23-set', now, {
          kind: 'general',
          topic: 'Evidenzbasierte Prävention',
          intro: 'Zwischen Trend-Diäten, Wunder-Supplements und echten wissenschaftlichen Leitlinien liegen Welten. Hier lernst du die vier bestbelegten Säulen der Prävention: Schlaf, Bewegung, Ernährung und Stressregulation.',
          style: 'discovery',
          format: 'workshop',
          mission: {
            title: 'Präventions-Werkstatt: Was wirkt wirklich?',
            role: 'Evidenz-Gesundheitscoach',
            setting: 'Ein 42-jähriger Berufstätiger will seine Gesundheit langfristig schützen, ist aber von widersprüchlichen Social-Media-Tipps völlig verunsichert.',
            goal: 'Filtere wissenschaftlich gesicherte Hebel für Schlaf, Herz-Kreislauf-Training, Ernährung und Stressbiologie heraus.',
          },
          hook: {
            title: 'Erst spontan einschätzen: Welcher „Wirkstoff“ senkt gleichzeitig Blutdruck, Blutzucker, Demenz- und Depressionsrisiko?',
            text: 'Wenn es eine Pille gäbe, die Blutdruck senkt, die Insulinsensitivität steigert, Gefäße elastisch hält, Tiefschlaf vertieft und die Stimmung stabilisiert — wie viele Minuten moderate Bewegung pro Woche empfiehlt die WHO mindestens?',
            analogy: 'Regelmäßige Bewegung ist das einzige „Kombinationsmedikament“ der Medizin, das fast alle Organsysteme gleichzeitig trainiert.',
            check: {
              type: 'choice',
              q: 'Wie lautet die WHO-Mindestempfehlung für moderate Ausdauerbewegung bei Erwachsenen pro Woche?',
              options: [
                'Mindestens 150–300 Minuten pro Woche (z. B. 5 × 30 min zügiges Gehen/Radfahren) plus 2 × Krafttraining',
                'Nur 20 Minuten pro Monat',
                'Täglich mindestens 3 Stunden Hochleistungssport — weniger bringt nichts',
              ],
              correct: 0,
              why: 'Genau! Schon der Sprung von „gar keine Bewegung“ auf **150 min/Woche** moderat + **2× Kraft** bringt den größten prozentualen Gesundheitsgewinn.',
            },
          },
          glossary: [
            { term: 'Zirkadianer Rhythmus', def: 'Etwa 24-stündige innere biologische Uhr (Taktgeber im Hypothalamus: SCN), maßgeblich synchronisiert durch helles Tageslicht und Dunkelheit.' },
            { term: 'Tiefschlaf (N3) & REM', def: 'Zentrale Schlafstadien im ca. 90-Minuten-Zyklus: N3 regeneriert Körper & Immunsystem (und reinigt das Gehirn); REM verarbeitet Emotionen & Gedächtnis.' },
            { term: 'Makro- & Mikronährstoffe', def: 'Makros liefern Energie & Baustoffe (Kohlenhydrate, Proteine, Fette); Mikros liefern keine Kalorien, sind aber für Enzyme & Stoffwechsel essenziell (Vitamine, Mineralstoffe).' },
            { term: 'Allostatische Last', def: 'Biologische „Abnutzung“ durch chronisch überlastete Stresssysteme (dauerhaft erhöhtes Cortisol, Blutdruck, Schlafmangel und Entzündungsneigung).' },
            { term: 'Karvonen-Formel', def: 'Praxisnahe Formel zur Bestimmung einer individuellen Trainingsherzfrequenz aus Ruhepuls, Maximalpuls und gewünschter Intensität.' },
          ],
          bites: [
            {
              title: 'Schlafarchitektur & Zirkadianik: Aktive Nachtschicht für Gehirn und Körper',
              text: 'Schlaf ist kein passiver „Aus-Schalter“, sondern hochaktive Reparaturzeit! Gesunde Erwachsene brauchen meist **7 bis 9 Stunden** Schlaf in wiederkehrenden **ca. 90-Minuten-Zyklen**: Leichtschlaf (**N1/N2**) → **Tiefschlaf (N3, besonders stark in der ersten Nachthälfte)** → **REM-Schlaf** (Traumschlaf, nimmt in der zweiten Nachthälfte zu). Im **Tiefschlaf** werden Wachstumshormon ausgeschüttet, Gewebe und Immunsystem gestärkt sowie Stoffwechselabfälle im Gehirn abtransportiert (glymphatisches System). Der **REM-Schlaf** festigt Lerninhalte und reguliert Emotionen. Gesteuert wird alles von unserer **inneren Uhr (SCN im Hypothalamus)**: Helles **Morgenlicht** stoppt **Melatonin** und stellt die Uhr exakt; starkes Blaulicht spät nachts, spätes Koffein ($t_{1/2} \\approx 5\\,\\text{h}$!) und Alkohol (zerstört REM- und Tiefschlaf!) stören die Schlafarchitektur messbar.',
              analogy: 'Wie eine Großstadt bei Nacht: Im Tiefschlaf rücken Bau- und Müllabfuhr aus; im REM-Schlaf sortiert das Archiv alle Erlebnisse des Tages.',
              takeaway: '7–9 h Schlaf mit intaktem Tiefschlaf (Regeneration) und REM (Gedächtnis/Emotionen) plus Morgenlicht sind ein Fundament jeder Prävention.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum führt ein „Schlummertrunk“ (Alkohol vor dem Schlafen) trotz schnelleren Einschlafens oft zu unerholsamen Nächten?',
                options: [
                  'Alkohol zerhackt die Schlafarchitektur (v. a. weniger REM-Schlaf, unruhigere zweite Nachthälfte und häufigeres Aufwachen)',
                  'Alkohol verdoppelt den erholsamen Tiefschlaf',
                  'Alkohol schaltet den zirkadianen Rhythmus dauerhaft ab',
                ],
                correct: 0,
                why: 'Genau! Alkohol sediert kurzfristig, verschlechtert aber nachweislich Schlafqualität, Atmung (Schnarchen) und Erholung.',
              },
            },
            {
              title: 'Bewegung & Herz-Kreislauf: Ausdauer + Kraft als stärkster Hebel',
              text: 'Die **WHO** empfiehlt Erwachsenen mindestens **150 bis 300 Minuten moderate Ausdauerbewegung** pro Woche (z. B. zügiges Gehen, Radfahren, Schwimmen — man kann noch sprechen, aber nicht singen) oder 75–150 Minuten intensive Belastung — **plus mindestens 2× pro Woche Krafttraining** für alle großen Muskelgruppen. Biologisch senkt regelmäßiges Training den Ruheblutdruck, verbessert die **Endothelfunktion** (mehr gefäßschützendes Stickstoffmonoxid NO), erhöht die **Insulinsensitivität** der Muskeln (Glukoseaufnahme sogar insulinunabhängig!) und erhält im Alter Muskelmasse und Knochendichte. Wichtig: **Jeder Schritt zählt** — der größte Nutzen liegt beim Wechsel von Inaktivität zu regelmäßiger Alltagsbewegung!',
              analogy: 'Muskeln sind nicht nur Motoren, sondern riesige „Zuckerschwämme“ und Hormonorgane (Myokine), die Entzündungen im ganzen Körper dämpfen.',
              takeaway: 'WHO-Basis: 150–300 min moderate Ausdauer + 2× Kraft pro Woche — stärkt Herz, Gefäße, Blutzucker, Knochen und Gehirn gleichzeitig.',
              figure: 1,
              check: {
                type: 'tf',
                statement: 'Krafttraining ist laut WHO nur für junge Leistungssportler sinnvoll, während Erwachsene im Alltag ausschließlich Ausdauertraining brauchen.',
                answer: false,
                why: 'Falsch! Mindestens 2× wöchentliches muskelkräftigendes Training gehört ausdrücklich zur WHO-Empfehlung für alle Erwachsenen — und schützt im Alter vor Muskelschwund (Sarkopenie) und Stürzen.',
              },
            },
            {
              title: 'Makro-/Mikronährstoffe & Stressbiologie: Muster statt Wundermittel',
              text: 'In der evidenzbasierten Ernährungsmedizin zählen **langfristige Muster** statt extremer Verbote: **Makronährstoffe** liefern Energie und Bausteine — komplexe **Kohlenhydrate & Ballaststoffe** (mind. ~30 g/Tag für Darmmikrobiom & Blutzuckerstabilität), hochwertige **Proteine** (Zellbau, Muskelerhalt) und überwiegend **ungesättigte Fette** (Olivenöl, Nüsse, Fisch). **Mikronährstoffe** (Vitamine wie D, $\\text{B}_{12}$, Folsäure; Mineralstoffe wie Eisen, Jod, Magnesium) sind unverzichtbare Enzymhelfer — bei ausgewogener Ernährung braucht man meist keine blinden Hochdosis-Supplements (Ausnahmen gezielt nach Bedarf/Labor, z. B. Vitamin $\\text{B}_{12}$ bei veganer Kost oder Folsäure vor/in der Schwangerschaft!). Gleichzeitig schützt aktive **Stressregulation** vor hoher **allostatischer Last**: Chronischer Dauerstress ohne Erholung hält Cortisol, Blutdruck, Entzündungsmarker und Schlafstörungen hoch.',
              contrast: {
                myth: '„Hochdosierte Vitamin-Cocktails aus der Drogerie gleichen Schlafmangel, Stress und Bewegungsmangel problemlos aus.“',
                reality: 'Kein Nahrungsergänzungsmittel ersetzt Schlaf, Bewegung und vollwertige Ernährung — unnötige Überdosierungen (v. a. fettlöslicher Vitamine A, D, E, K) können sogar schaden!',
                why: 'Gezielt ergänzen nur bei nachgewiesenem Mangel oder klarer medizinischer Indikation.',
              },
              takeaway: 'Pflanzenbetont-ballaststoffreiche Ernährung (mediterranes Muster), gezielte statt blinde Supplementierung und echte Erholungsphasen senken die allostatische Last.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Welche Rolle spielen **Ballaststoffe** (z. B. aus Vollkorn, Hülsenfrüchten, Gemüse, Nüssen) für die Prävention?',
                options: [
                  'Sie nähren das nützliche Darmmikrobiom, glätten Blutzuckerspitzen, senken LDL-Cholesterin und sind mit geringerem Herz-Kreislauf- und Darmkrebsrisiko verbunden',
                  'Sie werden im Dünndarm komplett in reinen Zucker umgewandelt',
                  'Sie liefern mehr Kalorien pro Gramm als reines Fett',
                ],
                correct: 0,
                why: 'Genau! Ballaststoffe gehören zu den am besten belegten Schutzfaktoren der gesamten Ernährungsmedizin.',
              },
            },
          ],
          figures: [
            {
              caption: 'Typischer Verlauf eines ca. 90-minütigen Schlafzyklus — vier bis fünf solche Zyklen bilden eine erholsame Nacht.',
              diagram: {
                type: 'timeline',
                title: 'Ein 90-Minuten-Schlafzyklus',
                events: [
                  { when: '0–10 min', label: 'N1: Einschlafphase (Übergang)' },
                  { when: '10–35 min', label: 'N2: Stabiler Leichtschlaf' },
                  { when: '35–70 min', label: 'N3: Tiefschlaf (Regeneration)' },
                  { when: '70–90 min', label: 'REM: Traum, Gedächtnis & Emotion' },
                ],
              },
            },
            {
              caption: 'Die evidenzbasierten WHO-Bewegungsziele pro Woche für Erwachsene.',
              diagram: {
                type: 'bars',
                title: 'WHO-Wochenziele für Gesundheit (Minuten / Einheiten)',
                unit: '',
                bars: [
                  { label: 'Moderat Ausdauer (min/Woche, Min.)', value: 150 },
                  { label: 'Moderat Ausdauer (min/Woche, Top)', value: 300 },
                  { label: 'Intensiv Ausdauer (min/Woche, Min.)', value: 75 },
                  { label: 'Tägliche Sitzpause alle (min)', value: 60 },
                ],
              },
            },
            {
              caption: 'Gesundheitliche Balance: Chronische Stresslast (allostatische Last) gegen evidenzbasierte Schutzfaktoren.',
              diagram: {
                type: 'balance',
                title: 'Allostatische Last vs. Präventions-Puffer',
                fulcrum: 'Gesundheit',
                left: {
                  label: 'Chronische Belastung',
                  items: ['Schlafmangel (< 6 h)', 'Dauerstress & hohe Cortisol-Last', 'Bewegungsmangel & Rauchen'],
                  weight: 6,
                },
                right: {
                  label: 'Evidenzbasierte Puffer',
                  items: ['7–9 h Schlaf & Morgenlicht', '150 min Ausdauer + 2× Kraft', 'Ballaststoffreich & sozialer Halt'],
                  weight: 7,
                },
              },
            },
          ],
          example: {
            problem: 'Sarah (38) hat einen Ruhepuls von $60/\\text{min}$ und eine geschätzte maximale Herzfrequenz von $180/\\text{min}$. Sie möchte im moderaten aeroben Präventionsbereich bei **65 % ihrer Herzfrequenzreserve** trainieren. Wie berechnet man ihren Trainingspuls nach der **Karvonen-Formel**?',
            steps: [
              'Herzfrequenzreserve (HFR) berechnen: $\\text{HF}_{\\max} - \\text{HF}_{\\text{Ruhe}} = 180 - 60 = 120/\\text{min}$.',
              'Gewünschten Anteil (65 %) der Reserve bestimmen: $120 \\cdot 0{,}65 = 78/\\text{min}$.',
              'Ruhepuls wieder addieren: $60 + 78 = 138/\\text{min}$.',
              'Alltagscheck („Talk-Test“): Bei rund $135\\text{–}142/\\text{min}$ atmet Sarah spürbar tiefer, kann aber noch in ganzen Sätzen sprechen — ideal für nachhaltigen Herz-Kreislauf-Schutz!',
            ],
            answer: 'Ihr moderater Ziel-Trainingspuls nach Karvonen liegt bei ca. $138/\\text{min}$ (rund $135\\text{–}142/\\text{min}$).',
            checkpoint: {
              afterStep: 2,
              question: 'Warum ist die Karvonen-Formel oft sinnvoller als eine starre „Einheits-Pulszahl“ für alle?',
              options: [
                'Weil sie den individuellen Ruhepuls (Fitnesszustand) mit einbezieht',
                'Weil der Ruhepuls beim Training immer 0 ist',
              ],
              correct: 0,
              explain: 'Genau! Ein trainiertes Herz mit niedrigerem Ruhepuls hat eine größere Herzfrequenzreserve.',
            },
            whatIf: {
              question: 'Was gilt, wenn jemand Betablocker einnimmt?',
              answer: 'Betablocker bremsen die Herzfrequenz künstlich — dann taugen Standard-Pulsformeln nicht! Stattdessen steuert man sicher nach dem subjektiven Belastungsempfinden (Talk-Test / Borg-Skala) in ärztlicher Absprache.',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Wie viele Minuten **moderate Ausdauerbewegung pro Woche** empfiehlt die WHO Erwachsenen mindestens?',
              min: 30,
              max: 400,
              step: 10,
              unit: 'min',
              answer: 150,
              tolerance: 20,
              hints: ['Denk an 5 Tage pro Woche je eine halbe Stunde zügiges Gehen oder Radfahren!'],
              explain: 'Die WHO empfiehlt mindestens 150–300 Minuten moderate Ausdauerbewegung pro Woche (plus 2× Krafttraining).',
            },
            {
              type: 'tune',
              afterBite: 1,
              prompt: 'Herz-Kreislauf-Trainingspuls (Karvonen-Formel): Stelle die Trainingsintensität `pct` (bei `rest = 60 /min` und `maxHr = 180 /min`) so ein, dass der Trainingspuls genau in die Zielzone **140 /min (±4 /min)** trifft!',
              expr: 'rest + (maxHr - rest) * pct / 100',
              vars: [
                { name: 'rest', label: 'Ruhepuls', min: 45, max: 90, step: 5, init: 60, unit: '/min' },
                { name: 'maxHr', label: 'Maximalpuls', min: 150, max: 200, step: 5, init: 180, unit: '/min' },
                { name: 'pct', label: 'Intensität', min: 30, max: 95, step: 5, init: 45, unit: '%' },
              ],
              result: { label: 'Ziel-Trainingspuls', unit: '/min' },
              plot: { xVar: 'pct', min: 30, max: 95 },
              goal: {
                kind: 'target',
                value: 140,
                tolerance: 4,
                claim: 'Moderater Trainingspuls 140 /min (±4) erreicht',
              },
              predictFirst: {
                q: 'Wenn der Ruhepuls 60 und der Maximalpuls 180 beträgt (Reserve = 120), bei welcher Intensität landet man nahe 140 /min?',
                options: ['Bei 30 % (96 /min)', 'Bei ca. 65–70 % (138–144 /min)', 'Bei 95 % (174 /min)'],
                correct: 1,
              },
              hints: [
                'Bei rest = 60 und maxHr = 180 ist die Reserve 120. 140 − 60 = 80 → 80 / 120 ≈ 67 %.',
                'Probiere pct = 65 (138 /min) oder pct = 70 (144 /min)!',
              ],
              explain: 'Im Bereich von 60–70 % der Herzfrequenzreserve trainierst du effektiv Herz, Gefäße und Stoffwechsel ohne Überlastung.',
            },
            {
              type: 'classify',
              afterBite: 0,
              prompt: 'Ordne jeden Vorgang dem Tiefschlaf (N3), dem REM-Schlaf oder dem zirkadianen Taktgeber zu.',
              groups: ['Tiefschlaf (N3)', 'REM-Schlaf', 'Zirkadianik (Innere Uhr)'],
              items: [
                { text: 'Körperliche Regeneration, Wachstumshormon & glymphatische Gehirnreinigung', group: 0 },
                { text: 'Lebhafte Träume, Emotionsverarbeitung & Gedächtnisverknüpfung', group: 1 },
                { text: 'Morgenlicht über die Netzhaut stoppt Melatonin und synchronisiert den SCN', group: 2 },
                { text: 'Dominiert besonders stark in der ersten Nachthälfte', group: 0 },
                { text: 'Tritt verstärkt in der zweiten Nachthälfte auf; Skelettmuskeln sind gehemmt', group: 1 },
                { text: 'Regelmäßige Aufstehzeiten halten Cortisol- und Schlaf-Rhythmus stabil', group: 2 },
              ],
              hints: ['Reparatur/erste Hälfte = Tiefschlaf N3; Träume/Emotionen = REM; Licht/Melatonin/SCN = Zirkadianik.'],
              explain: 'Alle drei Bausteine greifen ineinander — wer zu kurz schläft, kappt besonders den REM-Anteil am Morgen.',
            },
            {
              type: 'connect',
              afterBite: 2,
              prompt: 'Verbinde jeden evidenzbasierten Präventionshebel mit seinem bestbelegten biologischen Effekt.',
              nodes: [
                { id: 'kraft', label: '2× Krafttraining / Woche', role: 'Hebel' },
                { id: 'ballast', label: 'Ballaststoffe (≥ 30 g/Tag)', role: 'Hebel' },
                { id: 'licht', label: 'Helles Morgenlicht + 7–9 h Schlaf', role: 'Hebel' },
                { id: 'stress', label: 'Bewusste Stresspausen & Rückhalt', role: 'Hebel' },
                { id: 'muskel', label: 'Erhalt von Muskelmasse, Knochen & Insulinsensitivität', role: 'Effekt' },
                { id: 'darm', label: 'Stärkung Darmmikrobiom & LDL-/Blutzuckersenkung', role: 'Effekt' },
                { id: 'uhr', label: 'Stabile Melatonin-/Cortisol-Kurve & Regeneration', role: 'Effekt' },
                { id: 'allo', label: 'Senkung der chronischen allostatischen Last', role: 'Effekt' },
              ],
              edgeKinds: [{ id: 'foerdert', label: 'bewirkt', tone: 'teal' }],
              expected: [
                { from: 'kraft', to: 'muskel', kind: 'foerdert' },
                { from: 'ballast', to: 'darm', kind: 'foerdert' },
                { from: 'licht', to: 'uhr', kind: 'foerdert' },
                { from: 'stress', to: 'allo', kind: 'foerdert' },
              ],
              hints: ['Kraft → Muskeln/Knochen; Ballaststoffe → Darm/LDL; Morgenlicht → innere Uhr; Pausen → allostatische Last.'],
              explain: 'Diese vier einfachen, aber konsequenten Hebel übertreffen jedes teure Wundermittel bei Weitem.',
            },
            {
              type: 'case',
              facts: 'Thomas (44, Bürojob) schläft unter der Woche oft nur 5,5 Stunden (schaut bis 0:30 Uhr am hellen Bildschirm, trinkt abends zum Abschalten 2 Bier), bewegt sich kaum (2.800 Schritte/Tag), isst mittags meist Fast Food und überlegt, ein teures „Detox-Multivitamin-Abo“ für 90 €/Monat abzuschließen.',
              question: 'Entwirf für Thomas eine realistische, evidenzbasierte Empfehlung: Warum hilft das Detox-Abo kaum, und welche drei konkreten, machbaren Schritte aus Schlaf, Bewegung, Ernährung/Stress bringen den größten Gesundheitsgewinn?',
              rubric: [
                { criterion: 'Evidenzkritik: Klar begründet, warum „Detox“-Präparate überflüssig sind (Leber & Niere entgiften; Supplements ersetzen keine Basis)', points: 2 },
                { criterion: 'Schlaf-Hebel: Konkrete Schritte zu 7–8 h Schlaf, Bildschirmpause/Morgenlicht und Reduktion von Abendalkohol (zerstört REM/Tiefschlaf)', points: 3 },
                { criterion: 'Bewegungs-Hebel: Machbarer Einstieg Richtung WHO-Ziel (z. B. tägliche Gehblöcke + 2× kurzes Krafttraining)', points: 3 },
                { criterion: 'Ernährung & Stress: Einfaches Upgrade (mehr Ballaststoffe/Gemüse/Protein statt Verbotsdiät) + realistische Erholungsroutine', points: 2 },
              ],
              solution: '1) Warum kein Detox-Abo: Gesunde Leber und Nieren entgiften den Körper rund um die Uhr; Hochdosis-Supplements beheben weder Schlafmangel noch Bewegungsmangel und sind ohne nachgewiesenen Mangel rausgeworfenes Geld.\n2) Schlaf zuerst stabilisieren: Feste Bettzeit Richtung 7–8 h, 45–60 min vor dem Schlafen helles Bildschirmlicht reduzieren, morgens kurz ans Tageslicht und den täglichen Abendalkohol streichen/reduzieren, da Alkohol Tief- und REM-Schlaf zerhackt.\n3) Bewegung alltagstauglich steigern: Zuerst 20–30 min zügiges Gehen/Radfahren pro Tag (Schrittweise Richtung 150 min/Woche) plus 2× 20 min einfaches Ganzkörper-Krafttraining zu Hause.\n4) Ernährung & Stress ohne Dogma: Mittags einfache pflanzen- und ballaststoffreiche Optionen (Vollkorn, Hülsenfrüchte, Gemüse, gute Proteine) und abends eine kurze alkoholfreie Abschaltroutine (Spaziergang, Atemübung) zur Senkung der allostatischen Last.',
              hints: [
                'Welche Organe übernehmen beim Menschen ganz kostenlos die „Entgiftung“?',
                'Priorisiere kleine, realistische Gewohnheiten statt eines unrealistischen 100%-Programms ab morgen.',
              ],
            },
          ],
        }),
      },

      /* ---------- Lektion 24 ---------- */
      {
        id: 'smed-l24',
        title: 'Erste Hilfe & Medizinische Notfälle',
        goal: 'Das ABCDE-Schema, die stabile Seitenlage, die Herzdruckmassage (30:2, 100–120/min) mit AED sowie das sofortige Erkennen von Schlaganfall (FAST), Herzinfarkt und Anaphylaxie sicher beherrschen.',
        set: makeSet('smed-l24-set', now, {
          kind: 'general',
          topic: 'Erste Hilfe & Medizinische Notfälle',
          intro: 'Im Notfall zählt nicht medizinisches Spezialwissen, sondern Mut zum sofortigen Handeln: Der einzige echte Fehler ist, nichts zu tun! In dieser Abschlusslektion trainierst du lebensrettende Abläufe nach aktuellen Leitlinien.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Einsatz am Bahnsteig: Minuten entscheiden über Leben',
            role: 'Ersthelfer:in vor Ort',
            setting: 'Vor deinen Augen bricht ein älterer Herr plötzlich zusammen. Umstehende bleiben geschockt stehen — jetzt kommt es auf ruhige, klare Schritte an.',
            goal: 'Wende ABCDE, Stabile Seitenlage vs. Reanimation (30:2 + AED) sowie FAST, Herzinfarkt- und Anaphylaxie-Hilfe fehlerfrei an.',
          },
          glossary: [
            { term: 'ABCDE-Schema', def: 'Systematische Notfallprüfung in fester Priorität: Airway (Atemweg), Breathing (Atmung), Circulation (Kreislauf), Disability (Neurologie), Exposure (Umfeld/Wärme).' },
            { term: 'Reanimation (30:2)', def: 'Herz-Lungen-Wiederbelebung: 30 kräftige Herzdruckmassagen (5–6 cm tief, 100–120/min) im Wechsel mit 2 Beatmungen — bei Unsicherheit: durchgehend drücken!' },
            { term: 'AED', def: 'Automatisierter Externer Defibrillator: analysiert selbstständig den Herzrhythmus, gibt klare Sprachanweisungen und gibt nur bei Bedarf (z. B. Kammerflimmern) einen Schock ab.' },
            { term: 'FAST-Test', def: 'Schnelltest für Schlaganfall: Face (Gesicht/Mundwinkel), Arms (Armhalteversuch), Speech (Sprache), Time (sofort 112!).' },
            { term: 'Anaphylaxie', def: 'Akute, lebensbedrohliche allergische Gesamtreaktion mit Atemnot und/oder Kreislaufabfall — Notfallmedikament Nr. 1 ist Adrenalin i.m. (Autoinjektor).' },
          ],
          bites: [
            {
              title: 'Ruhe bewahren, Eigenschutz, 112 & das ABCDE-Schema',
              text: 'Jede Erste Hilfe beginnt mit **Eigenschutz** (Verkehr sichern, Gefahr prüfen — ein verletzter Helfer hilft niemandem!). Danach folgen die Notfallprofis weltweit dem **ABCDE-Schema** („Treat first what kills first“):\n- **A – Airway (Atemwege):** Ist der Atemweg frei (Kopf vorsichtig überstrecken, Kinn anheben bei Bewusstlosen)?\n- **B – Breathing (Atmung):** Atmet die Person normal? (Sehen, Hören, Fühlen für max. **10 Sekunden**).\n- **C – Circulation (Kreislauf):** Lebensbedrohliche starke Blutungen sofort abdrücken; bei fehlender normaler Atmung sofort Herzdruckmassage!\n- **D – Disability (Bewusstsein & Neurologie):** Ansprechbar? Pupillen, Lähmungen, Sprachstörung (FAST), Blutzucker bedenken.\n- **E – Exposure (Umfeld & Wärmeerhalt):** Weitere Verletzungen prüfen, vor Auskühlung schützen (Rettungsdecke).\nBeim **Notruf 112** gilt: **Wo** ist es passiert? **Was** ist passiert? Und einfach **dranbleiben** — die Leitstelle fragt gezielt ab und leitet dich sogar telefonisch bei der Reanimation an!',
              analogy: 'ABCDE ist die Cockpit-Checkliste der Notfallmedizin: Erst die sofort lebensbedrohlichen Probleme (Atemweg, Atmung, Blutung/Kreislauf), dann der Rest.',
              takeaway: 'Eigenschutz → Ansprechen → Atmung prüfen (10 s) → 112 → strukturiert nach ABCDE handeln.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Warum kommt beim ABCDE-Schema **A (Airway)** und **B (Breathing)** immer vor **D (Disability)** und **E (Exposure)**?',
                options: [
                  'Weil ein verlegter Atemweg oder Atemstillstand innerhalb weniger Minuten zum Tod führt („Treat first what kills first“)',
                  'Weil es rein alphabetisch nach Schweregrad der Hautverletzungen sortiert ist',
                  'Weil man bei Bewusstlosen nie die Atmung prüft',
                ],
                correct: 0,
                why: 'Genau! Das Gehirn verträgt nur ca. 3–5 Minuten ohne Sauerstoff — Atemweg, Atmung und Kreislauf haben stets höchste Priorität.',
              },
            },
            {
              title: 'Bewusstlosigkeit: Stabile Seitenlage vs. Herzdruckmassage (30:2) & AED',
              text: 'Eine Person reagiert nicht auf lautes Ansprechen und vorsichtiges Rütteln an den Schultern. Jetzt sofort Kopf überstrecken, Kinn anheben und **maximal 10 Sekunden** die Atmung prüfen:\n- **Normale Atmung vorhanden:** Person in die **stabile Seitenlage** drehen (hält den Atemweg frei, Erbrochenes kann abfließen), **112** rufen, zudecken und Atmung **jede Minute erneut kontrollieren**!\n- **KEINE normale Atmung** (oder nur vereinzelte, röchelnde **Schnappatmung** — das ist KEINE normale Atmung!): Sofort **112** rufen (lassen), jemanden gezielt losschicken um einen **AED** zu holen, und **sofort mit der Herzdruckmassage starten**: Handballen mitten auf das Brustbein, Arme gestreckt, **5–6 cm tief**, Frequenz **100–120/min** (Takt wie „Stayin’ Alive“), nach je **30 Kompressionen 2 Beatmungen** (wer unsicher ist oder nicht beatmen kann: **durchgehend drücken!**). Sobald der **AED** da ist: einschalten, Elektroden wie abgebildet aufkleben und den Sprachanweisungen folgen — **du kannst nichts falsch machen**, ein AED schockt niemals fälschlich!',
              contrast: {
                myth: '„Ich habe Angst, bei der Herzdruckmassage eine Rippe zu brechen oder den AED falsch zu bedienen — lieber warte ich auf den Rettungswagen.“',
                reality: 'Ohne sofortige Herzdruckmassage sinkt die Überlebenschance pro Minute um ca. **10 %**! Eine heilbare Rippenverletzung rettet ein Leben, und der AED analysiert vollautomatisch und schützt vor Fehlschocks.',
                why: 'Der einzige Fehler bei einem Kreislaufstillstand ist, nicht zu drücken!',
              },
              takeaway: 'Normale Atmung → stabile Seitenlage + 112. Keine normale Atmung (auch Schnappatmung!) → 112 + AED + sofort drücken (30:2, 100–120/min, 5–6 cm)!',
              figure: 1,
              check: {
                type: 'choice',
                q: 'Du findest eine bewusstlose Person, die alle 10 Sekunden nur einmal komisch schnappend nach Luft zieht (Schnappatmung). Was tust du sofort?',
                options: [
                  'Stabile Seitenlage, weil sie ja noch irgendwie atmet',
                  'Als Kreislaufstillstand werten: sofort 112 & AED veranlassen und unverzüglich mit der Herzdruckmassage beginnen',
                  'Erst 5 Minuten abwarten, ob die Atmung besser wird',
                ],
                correct: 1,
                why: 'Lebenswichtig! **Schnappatmung** tritt oft in den ersten Minuten eines Herz-Kreislauf-Stillstands auf — sie ist **keine** normale Atmung und erfordert sofortige Reanimation!',
              },
            },
            {
              title: 'Drei zeitkritische Notfälle erkennen: Schlaganfall (FAST), Herzinfarkt & Anaphylaxie',
              text: 'Auch bei ansprechbaren Menschen gibt es Notfälle, bei denen jede Minute über Leben oder bleibende Schäden entscheidet:\n1. **Schlaganfall — FAST-Test:** **F**ace (hängender Mundwinkel beim Lächeln?), **A**rms (beide Arme vorstrecken, Handflächen oben — sinkt einer ab?), **S**peech (einfachen Satz nachsprechen — verwaschen/Wortfindungsstörung?), **T**ime (**sofort 112**, Beginn der Symptome notieren! „Time is Brain“ — Gerinnsel können oft nur in einem engen Zeitfenster aufgelöst/entfernt werden).\n2. **Herzinfarkt:** Starkes Druck-, Brenn- oder Engegefühl hinter dem Brustbein (> 5 min), oft Ausstrahlung in linken/beide Arme, Rücken, Kiefer oder Oberbauch, Kaltschweiß, Übelkeit, Atemnot, Todesangst (bei Frauen und Älteren oft auch untypisch wie Oberbauchschmerz/Atemnot!). **Sofort 112**, Person **nicht** gehen lassen, **Oberkörper erhöht lagern**, enge Kleidung öffnen, beruhigen.\n3. **Anaphylaxie (schwerste allergische Reaktion):** Nach Stich, Nahrungsmittel oder Medikament plötzlich Atemnot/Pfeifen, Schwellung von Zunge/Hals, Heiserkeit, Schwindel/Kreislaufabfall → **sofort 112** und falls vorhanden **Adrenalin-Autoinjektor sofort intramuskulär in die Außenseite des Oberschenkels** (geht im Notfall auch durch dünne Hose!) anwenden.',
              pitfall: 'Niemals eine Person mit Verdacht auf Herzinfarkt oder Schlaganfall selbst mit dem Privatwagen ins Krankenhaus fahren! Nur der Rettungsdienst (112) hat Defibrillator, Sauerstoff, Notfallmedikamente und meldet direkt die richtige Spezialklinik (Stroke Unit / Herzkatheter) an.',
              takeaway: 'Schlaganfall = FAST + 112 · Herzinfarkt = Oberkörper hoch + Ruhe + 112 · Anaphylaxie = Adrenalin i.m. (Oberschenkel außen) + 112.',
              figure: 2,
              check: {
                type: 'choice',
                q: 'Wohin wird ein Adrenalin-Autoinjektor (z. B. bei lebensbedrohlicher Erdnuss- oder Wespenstich-Anaphylaxie) gespritzt?',
                options: [
                  'Intramuskulär in die Außenseite des Oberschenkels',
                  'Direkt in das Brustbein (Herz)',
                  'Unter die Zunge',
                ],
                correct: 0,
                why: 'Exakt! Der große seitliche Oberschenkelmuskel ist hervorragend durchblutet, sicher erreichbar und sorgt dafür, dass Adrenalin binnen Minuten Kreislauf und Atemwege stabilisiert.',
              },
            },
          ],
          figures: [
            {
              caption: 'Das standardisierte ABCDE-Schema für die strukturierte Erstbeurteilung im Notfall.',
              diagram: abcdeFlow,
            },
            {
              caption: 'Der entscheidende Entscheidungsbaum bei einer bewusstlosen Person: Atmung normal oder nicht?',
              diagram: {
                type: 'decision',
                title: 'Bewusstlose Person: Seitenlage oder Reanimation?',
                question: 'Reagiert die Person auf Ansprechen & Rütteln?',
                yes: 'Ansprechen, trösten, ABCDE prüfen, ggf. 112',
                no: {
                  question: 'Normale Atmung (max. 10 s prüfen)?',
                  yes: 'Stabile Seitenlage + 112 + Atmung prüfen',
                  no: 'Sofort 112 + AED + Herzdruckmassage 30:2!',
                },
              },
            },
            {
              caption: 'Bei Herz-Kreislauf-Stillstand übernimmt deine Herzdruckmassage mechanisch die Pumpfunktion des Herzens, bis der AED und der Rettungsdienst eintreffen.',
              diagram: {
                type: 'preset',
                preset: 'herz',
                title: 'Herz als Doppelpumpe: Warum Drücken das Gehirn rettet',
              },
            },
          ],
          example: {
            problem: 'Beim Abendessen beginnt dein Onkel (64) plötzlich, beim Reden zu lallen. Sein rechter Mundwinkel hängt leicht herunter, und als du ihn bittest, beide Arme nach vorn zu strecken, sinkt der rechte Arm ab. Er sagt: „Ach, das geht gleich wieder weg, ich leg mich kurz hin.“ Wie handelst du?',
            steps: [
              'FAST-Test auswerten: **F**ace (hängender Mundwinkel) +, **A**rms (Absinken rechts) +, **S**peech (verwaschene Sprache) + → hochgradiger Verdacht auf **akuten Schlaganfall**!',
              '**T = Time** sofort umsetzen: Unverzüglich **Notruf 112** wählen und klar „Verdacht auf Schlaganfall, FAST positiv“ melden — keinesfalls abwarten oder schlafen legen!',
              'Zeitpunkt festhalten: Genaue Uhrzeit notieren, zu der er zuletzt völlig unauffällig war (entscheidend für die Lyse-/Thrombektomie-Therapie in der Stroke Unit).',
              'Bis zum Eintreffen des Rettungsdienstes: Oberkörper leicht erhöht lagern (ca. 30°), **nichts zu trinken oder essen geben** (Schluckstörung / Erstickungsgefahr!), ruhig bleiben und Bewusstsein/Atmung überwachen.',
            ],
            answer: 'Sofort 112 mit Stichwort Schlaganfall, genauen Symptombeginn notieren, Oberkörper leicht hoch, nichts zu trinken geben und engmaschig überwachen.',
            checkpoint: {
              afterStep: 2,
              question: 'Warum darfst du deinem Onkel jetzt auf keinen Fall ein Glas Wasser zur Beruhigung geben?',
              options: [
                'Wegen möglicher Schluckstörung beim Schlaganfall besteht akute Erstickungs- und Aspirationsgefahr',
                'Weil Wasser den Blutdruck sofort auf 0 senkt',
              ],
              correct: 0,
              explain: 'Sehr wichtig! Bei Schlaganfallverdacht gilt strikt: nichts essen, nichts trinken, keine eigenmächtigen Medikamente (auch kein Aspirin — es könnte eine Hirnblutung sein!).',
            },
            whatIf: {
              question: 'Was tust du, falls dein Onkel vor Eintreffen des Rettungsdienstes plötzlich das Bewusstsein verliert?',
              answer: 'Sofort Atmung prüfen (10 s): Bei normaler Atmung stabile Seitenlage; falls keine normale Atmung mehr besteht, sofort Herzdruckmassage starten!',
            },
          },
          labs: [],
          bossIndex: 4,
          tasks: [
            {
              type: 'order',
              afterBite: 1,
              prompt: 'Bringe die Erste-Hilfe-Schritte bei einer plötzlich zusammengebrochenen Person ohne normale Atmung in die richtige Reihenfolge.',
              items: [
                'Eigenschutz prüfen und Person laut ansprechen sowie an den Schultern rütteln',
                'Um Hilfe rufen, Kopf überstrecken und Atmung max. 10 Sekunden prüfen',
                'Keine normale Atmung → Notruf 112 absetzen und gezielt einen AED holen lassen',
                'Sofort Herzdruckmassage in der Brustmitte starten (30:2, 100–120/min, 5–6 cm tief)',
                'AED einschalten, Elektroden aufkleben und Sprachanweisungen bis Rettungsdienst folgen',
              ],
              hints: ['Eigenschutz & Bewusstsein → Atmung prüfen → 112 & AED → sofort drücken → AED nutzen.'],
              explain: 'Prüfen – Rufen – Drücken: Diese einfache Kette verdreifacht die Überlebenschance bei plötzlichem Herzstillstand!',
            },
            {
              type: 'estimate',
              afterBite: 1,
              prompt: 'Welche Frequenz (Kompressionen pro Minute) wird bei der Herzdruckmassage empfohlen? (Gib die Mitte des Zielbereichs 100–120/min an)',
              min: 60,
              max: 160,
              step: 5,
              unit: '/min',
              answer: 110,
              tolerance: 10,
              hints: ['Etwa knapp 2 Mal pro Sekunde — im Rhythmus von „Stayin’ Alive“ (100 bis 120 pro Minute).'],
              explain: 'Der Leitlinien-Zielbereich liegt bei **100 bis 120 Kompressionen pro Minute** bei einer Drucktiefe von 5–6 cm (vollständige Entlastung nach jedem Druck!).',
            },
            makeLabelTask(
              'Beschrifte die fünf Prioritätsstufen des notfallmedizinischen ABCDE-Schemas.',
              abcdeFlow,
              [0, 1, 2, 3, 4],
              ['A = Airway, B = Breathing, C = Circulation, D = Disability, E = Exposure.'],
              'Das ABCDE-Schema gibt auch unter größtem Stress sofort Struktur und verhindert, dass Lebensgefahr übersehen wird.',
            ),
            {
              type: 'classify',
              afterBite: 2,
              prompt: 'Ordne jedes Warnzeichen oder jede Sofortmaßnahme dem passenden medizinischen Notfall zu.',
              groups: ['Schlaganfall (FAST)', 'Herzinfarkt', 'Anaphylaxie'],
              items: [
                { text: 'Hängender Mundwinkel, Arm sinkt ab, verwaschene Sprache', group: 0 },
                { text: 'Starkes Engegefühl hinter dem Brustbein mit Ausstrahlung in Arm/Kiefer & Kaltschweiß', group: 1 },
                { text: 'Plötzliche Atemnot, Zungenschwellung & Schwindel Minuten nach einem Wespenstich', group: 2 },
                { text: 'Adrenalin-Autoinjektor sofort intramuskulär in den seitlichen Oberschenkel', group: 2 },
                { text: 'Genaue Uhrzeit des Symptombeginns notieren, nichts zu trinken geben, sofort 112', group: 0 },
                { text: 'Oberkörper erhöht lagern, jede körperliche Anstrengung vermeiden, sofort 112', group: 1 },
              ],
              hints: ['Gesicht/Arm/Sprache = Schlaganfall; Brustenge = Herzinfarkt; Stich/Schwellung/Adrenalin = Anaphylaxie.'],
              explain: 'Alle drei Notfälle erfordern sofort den Notruf 112 — aber jede Sekunde vor Eintreffen des Teams zählt!',
            },
            {
              type: 'scenario',
              prompt: 'Boss-Notfallsimulator: Im Einkaufszentrum bricht eine Frau (58) plötzlich neben dir zusammen. Triff unter Zeitdruck die lebensrettenden Entscheidungen!',
              meters: [
                { id: 'sauerstoff', label: 'Hirn-Sauerstoff', init: 80, min: 0, max: 100, unit: '%' },
                { id: 'zeit', label: 'Überlebenschance', init: 75, min: 0, max: 100, unit: '%' },
              ],
              start: 'e1',
              nodes: [
                {
                  id: 'e1',
                  text: 'Die Frau liegt reglos am Boden, der Weg ist frei und sicher. Du kniest neben ihr, sprichst sie laut an und rüttelst vorsichtig an den Schultern — keine Reaktion. Was machst du jetzt zuerst?',
                  choices: [
                    {
                      text: 'Umstehende gezielt ansprechen („Hilfe!“), Kopf vorsichtig überstrecken, Kinn anheben und maximal 10 Sekunden die Atmung prüfen.',
                      next: 'e2_ok',
                      score: 2,
                      feedback: 'Perfekt nach „Prüfen – Rufen – Drücken“! Du verlierst keine Sekunde und öffnest den Atemweg.',
                      effects: { sauerstoff: -5, zeit: 10 },
                    },
                    {
                      text: 'Erst 2 Minuten nach dem Ausweis suchen und ihren Hausarzt anrufen.',
                      next: 'e2_late',
                      score: 0,
                      feedback: 'Kritischer Zeitverlust! Bei möglichem Kreislaufstillstand zählt jede einzelne Sekunde.',
                      effects: { sauerstoff: -30, zeit: -25 },
                    },
                  ],
                },
                {
                  id: 'e2_ok',
                  text: 'Du prüfst 10 Sekunden lang: Der Brustkorb hebt sich nicht normal — nur einmal ein einzelnes, kurzes Röcheln (Schnappatmung). Wie handelst du sofort?',
                  choices: [
                    {
                      text: 'Schnappatmung = Kreislaufstillstand! Ich weise eine Person klar an: „Sie in der roten Jacke: 112 rufen und AED holen!“ und starte sofort Herzdruckmassage (100–120/min, 5–6 cm tief).',
                      next: 'e3_cpr',
                      score: 2,
                      feedback: 'Lebensrettend! Klare Delegation verhindert den Zuschauereffekt, und dein sofortiges Drücken versorgt das Gehirn mit Blut.',
                      effects: { sauerstoff: 15, zeit: 15 },
                    },
                    {
                      text: 'Ich drehe sie in die stabile Seitenlage, weil sie ja einmal geröchelt hat.',
                      next: 'e3_wrong',
                      score: 0,
                      feedback: 'Gefährliche Falle! Schnappatmung ist KEINE normale Atmung — in der Seitenlage bleibt das Herz stehen!',
                      effects: { sauerstoff: -35, zeit: -30 },
                    },
                  ],
                },
                {
                  id: 'e2_late',
                  text: 'Ein Passant ruft, sie atme gar nicht mehr! Du merkst, dass keine normale Atmung vorhanden ist. Wie rettest du jetzt die Situation?',
                  choices: [
                    {
                      text: 'Sofort 112 & AED delegieren und ohne weitere Verzögerung kräftige Herzdruckmassage in der Brustmitte starten (100–120/min, 5–6 cm).',
                      next: 'e3_cpr',
                      score: 2,
                      feedback: 'Endlich — jeder sofortige Druck auf das Brustbein pumpt wieder Blut zum Gehirn!',
                      effects: { sauerstoff: 15, zeit: 10 },
                    },
                    {
                      text: 'Lieber auf den Rettungswagen warten, um keine Rippe zu verletzen.',
                      next: 'end_fail',
                      score: 0,
                      feedback: 'Ohne sofortige Herzdruckmassage erleidet das Gehirn nach wenigen Minuten schwere Schäden.',
                      effects: { sauerstoff: -45, zeit: -40 },
                    },
                  ],
                },
                {
                  id: 'e3_cpr',
                  text: 'Nach 2 Minuten bringt ein Helfer den AED! Während du weiterdrückst, schaltet er das Gerät ein. Der AED sagt: „Analyse läuft — Patientin nicht berühren! Schock empfohlen.“ Was tust du?',
                  choices: [
                    {
                      text: 'Kurz alle Hände weg während Analyse & Schockauslösung, und unmittelbar nach dem Schock sofort wieder mit der Herzdruckmassage weitermachen, bis der Rettungsdienst übernimmt.',
                      next: 'end_saved',
                      score: 2,
                      feedback: 'Lehrbuchreif! Minimale Pausen beim Drücken plus rasche Defibrillation geben die höchste Überlebenschance.',
                      effects: { sauerstoff: 10, zeit: 15 },
                    },
                    {
                      text: 'Den AED wieder ausschalten — elektrische Schocks sind zu gefährlich für Laien.',
                      next: 'end_mid',
                      score: 0,
                      feedback: 'Der AED analysiert vollautomatisch und gibt nur bei schockbarem Rhythmus (Kammerflimmern) frei — genau das rettet das Leben!',
                      effects: { sauerstoff: -15, zeit: -20 },
                    },
                  ],
                },
                {
                  id: 'e3_wrong',
                  text: 'Nach 30 Sekunden in der Seitenlage bewegt sich gar nichts mehr — der andere Helfer ruft: „Sie atmet nicht!“ Was tust du?',
                  choices: [
                    {
                      text: 'Sofort auf den Rücken drehen, 112 & AED anweisen und sofort kräftig drücken (100–120/min, Brustmitte)!',
                      next: 'end_mid',
                      score: 2,
                      feedback: 'Wichtige Korrektur! Merke dir für den Ernstfall: Schnappatmung bedeutet sofort reanimieren.',
                      effects: { sauerstoff: 15, zeit: 10 },
                    },
                    {
                      text: 'In Seitenlage belassen und abwarten.',
                      next: 'end_fail',
                      score: 0,
                      feedback: 'Ohne Herzdruckmassage bei Atemstillstand geht wertvollste Überlebenszeit verloren.',
                      effects: { sauerstoff: -40, zeit: -35 },
                    },
                  ],
                },
                {
                  id: 'end_saved',
                  text: 'Mission erfüllt — Leben gerettet! Der Rettungsdienst übernimmt nach 6 Minuten eine stabil versorgte Patientin. Du hast Prüfen – Rufen – Drücken und den AED perfekt eingesetzt!',
                  choices: [],
                },
                {
                  id: 'end_mid',
                  text: 'Wichtige Lernerfahrung: Du hast den Ernst erkannt, aber Schnappatmung und sofortiger AED-Einsatz sind im Ernstfall entscheidend. Spiel die Rettungskette gern direkt noch einmal fehlerfrei durch!',
                  choices: [],
                },
                {
                  id: 'end_fail',
                  text: 'Zu lange gezögert! Im Ernstfall gilt immer: Prüfen (10 s) – Rufen (112 + AED) – sofort Drücken (100–120/min). Starte den Simulator gleich nochmal und rette das Leben!',
                  choices: [],
                },
              ],
              hints: ['Prüfen (max. 10 s) → Schnappatmung = KEINE normale Atmung → sofort 112 + AED + Herzdruckmassage!'],
              explain: 'Schnelles Handeln von Laien in den ersten 3–5 Minuten ist der wichtigste Einzelfaktor fürs Überleben bei plötzlichem Herzstillstand.',
            },
          ],
        }),
      },
    ],
    test: makeSet('smed-st6-test', now, {
      kind: 'general',
      topic: 'Abschluss-Stufentest Stufe 6: Prävention, Diagnostik & Notfallmedizin',
      intro: 'Das große Finale des Kurses „Medizin, Anatomie & Gesundheit“: 5 praxisnahe Prüfungsaufgaben zu Laborwerten, Volkskrankheiten, Prävention und Notfallmedizin!',
      tasks: [
        {
          type: 'hotspot',
          prompt: 'Bei Verdacht auf akuten Schlaganfall (FAST-Test positiv) gilt „Time is Brain“. Klicke auf das betroffene Organ in der Anatomie-Übersicht.',
          diagram: {
            type: 'preset',
            preset: 'anatomie',
            title: 'Abschlusstest: Zielorgan beim FAST-Test',
          },
          targetId: 'gehirn',
          hints: ['Es liegt geschützt im Schädel und steuert Sprache, Mimik und Armbewegungen.'],
          explain: 'Beim Schlaganfall wird ein Teil des **Gehirns** plötzlich nicht mehr ausreichend durchblutet (oder es tritt eine Blutung auf) — jede Minute bis zur 112 zählt!',
        },
        {
          type: 'classify',
          prompt: 'Ordne jeden Laborbefund seiner wahrscheinlichsten klinischen Spur zu.',
          groups: ['Blut & Entzündung', 'Stoffwechsel & Diabetes', 'Niere & Leber'],
          items: [
            { text: 'Hb = 9,6 g/dL (erniedrigt) & CRP = 85 mg/L (stark erhöht)', group: 0 },
            { text: 'HbA1c = 7,1 % (Langzeitblutzucker über 8–12 Wochen)', group: 1 },
            { text: 'Kreatinin deutlich erhöht & eGFR erniedrigt', group: 2 },
            { text: 'GPT (ALT) deutlich erhöht bei normalem Blutbild', group: 2 },
            { text: 'Thrombozyten stark erniedrigt (erhöhte Blutungsneigung)', group: 0 },
            { text: 'Wiederholte Nüchternglukose 142 mg/dL', group: 1 },
          ],
          hints: ['Hb/CRP/Thrombo = Blut & Entzündung; HbA1c/Glukose = Stoffwechsel; Kreatinin/GPT = Niere & Leber.'],
          explain: 'Systematisches Gruppieren nach Organsystemen macht jeden Laborbogen sofort lesbar.',
        },
        {
          type: 'spotError',
          prompt: 'Finde die lebensgefährliche Fehlentscheidung in diesem Notfallprotokoll.',
          steps: [
            'Ein Kollege entwickelt nach dem Essen plötzlich pfeifende Atemnot, geschwollene Lippen und Schwindel (bekannte Erdnussallergie).',
            'Eine Kollegin ruft sofort den Notruf 112 und meldet eine schwere allergische Reaktion (Anaphylaxie).',
            'Da er einen Adrenalin-Autoinjektor dabei hat, wartet man sicherheitshalber 20 Minuten ab, ob sich die Atemnot von selbst beruhigt.',
            'Bei Atemnot wird der Oberkörper erhöht gelagert (bei Kreislaufschock Beine flach/hoch) und er wird keine Sekunde allein gelassen.',
          ],
          errorIndex: 2,
          fixes: [
            'Bei Anaphylaxie mit Atemnot oder Kreislaufbeteiligung darf niemals abgewartet werden — der Adrenalin-Autoinjektor wird sofort intramuskulär in den seitlichen Oberschenkel angewendet!',
            'Bei einer Anaphylaxie darf man niemals 112 rufen.',
            'Erdnüsse lösen ausschließlich Autoimmunerkrankungen aus, keine Allergien.',
          ],
          correctFix: 0,
          hints: ['Darf man bei akuter Anaphylaxie mit Atemnot und Schwindel abwarten, bevor man Adrenalin gibt?'],
          explain: 'Adrenalin i.m. ist bei Anaphylaxie das lebensrettende Mittel der ersten Wahl — frühe Gabe rettet Leben!',
        },
        {
          type: 'order',
          prompt: 'Ordne die Maßnahmen beim Auffinden einer reglosen Person im Park in die korrekte Leitlinien-Reihenfolge.',
          items: [
            'Eigenschutz prüfen, laut ansprechen und vorsichtig an den Schultern rütteln',
            'Kopf überstrecken, Kinn anheben und Atmung max. 10 Sekunden prüfen',
            'Keine normale Atmung → sofort 112 rufen (lassen) und AED anfordern',
            'Unverzüglich Herzdruckmassage (30:2, 100–120/min, 5–6 cm tief) starten und AED einsetzen',
          ],
          hints: ['Prüfen → Rufen → Drücken & AED!'],
          explain: 'Diese vier klaren Schritte retten im Ernstfall Menschenleben.',
        },
        {
          type: 'multi',
          prompt: 'Großer Abschluss-Check: Welche Aussagen aus Stufe 6 stimmen? (Wähle alle richtigen)',
          options: [
            'Die WHO empfiehlt Erwachsenen mindestens 150–300 Minuten moderate Ausdauerbewegung plus 2× Krafttraining pro Woche.',
            'Diabetes Typ 1 beruht auf einer autoimmunen Zerstörung der Beta-Zellen (absoluter Insulinmangel), Typ 2 primär auf Insulinresistenz.',
            'Bluthochdruck verursacht immer starke Kopfschmerzen, sodass man ihn ohne Messgerät sicher erkennt.',
            'Beim Schlaganfall steht FAST für Face, Arms, Speech und Time (sofort 112!).',
          ],
          correct: [0, 1, 3],
          hints: ['Prüfe Aussage 3: Warum heißt Bluthochdruck „Silent Killer“?'],
          explain: 'Bluthochdruck bleibt jahrelang unbemerkt — regelmäßiges Messen, evidenzbasierte Prävention und sichere Erste Hilfe bilden zusammen echte medizinische Alltagskompetenz!',
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 6: Persönlicher Gesundheits-, Präventions- & Notfall-Leitfaden',
      brief: 'Führe dein gesamtes Wissen aus den Stufen 4 bis 6 in einem praxistauglichen, 1-seitigen Familien-Leitfaden zusammen: (1) Ein Mini-Glossar der wichtigsten Vorsorge-Laborwerte für das nächste Arztgespräch, (2) ein realistischer persönlicher Wochen-Präventionsplan (Schlaf, Bewegung, Ernährung, Stress) ohne Mythen und (3) eine glasklare 112-Notfallkarte für Kühlschrank oder Geldbeutel (ABCDE, Reanimation 30:2 + AED, FAST, Herzinfarkt, Anaphylaxie).',
      steps: [
        'Labor-Kurzkompass: Erkläre in je 1 Satz die Bedeutung von Hb, CRP, HbA1c, Kreatinin/eGFR und GPT (ALT) sowie die goldene Regel, warum Einzelwerte immer mit Klinik & Verlauf bewertet werden.',
        'Evidenzbasierter Präventionsplan: Formuliere konkrete, alltagstaugliche Wochenziele für Schlaf (7–9 h + Morgenlicht), Bewegung (WHO 150 min + 2× Kraft), Ernährung (Ballaststoffe/mediterran) und Stresspuffer.',
        'Notfallkarte „Prüfen – Rufen – Drücken“: Fasse kompakt zusammen, wann Stabile Seitenlage und wann sofortige Herzdruckmassage (30:2, 100–120/min, 5–6 cm, AED) gilt — inklusive Schnappatmung-Warnung.',
        'Zeitkritische Notfälle auf einen Blick: Schreibe je 2 knackige Zeilen für Schlaganfall (FAST), Herzinfarkt und Anaphylaxie (Adrenalin i.m.) — immer mit sofortigem Notruf 112.',
      ],
      deliverable: 'text',
      rubric: [
        { criterion: 'Alle fünf Kern-Laborwerte (Hb, CRP, HbA1c, Kreatinin/eGFR, GPT) korrekt erklärt + Hinweis auf Gesamtkontext', points: 2 },
        { criterion: 'Evidenzbasierter Präventionsplan deckt Schlaf, WHO-Bewegung, Ernährung und Stress realistisch ab', points: 3 },
        { criterion: 'Reanimations- und Seitenlagen-Entscheidung (inkl. 30:2, 100–120/min, AED, Schnappatmung) fehlerfrei', points: 3 },
        { criterion: 'FAST (Schlaganfall), Herzinfarkt und Anaphylaxie (Adrenalin i.m. seitlicher Oberschenkel) korrekt und sofort handlungsorientiert', points: 2 },
      ],
      starter: `=== 1. LABOR-KURZKOMPASS ===
- Hb / CRP / HbA1c / Kreatinin / GPT: ...

=== 2. MEIN EVIDENZBASIERTER WOCHENPLAN ===
- Schlaf & Zirkadianik: ...
- Bewegung (WHO): ...
- Ernährung & Stress: ...

=== 3. NOTFALLKARTE 112 ===
- Bewusstlos (Atmung normal vs. keine normale Atmung): ...
- Schlaganfall (FAST) / Herzinfarkt / Anaphylaxie: ...`,
      solution: `=== 1. LABOR-KURZKOMPASS ===
- Hb: Sauerstofftransport (niedrig = Anämie).
- CRP: Schneller Entzündungsmarker aus der Leber (zeigt Entzündung, nicht allein den Ort).
- HbA1c: 8–12-Wochen-Blutzuckergedächtnis (normal < 5,7 %, Diabetes ≥ 6,5 %).
- Kreatinin / eGFR: Filterleistung der Nieren.
- GPT (ALT): Leberspezifischer Zellschadensmarker (GOT kommt auch im Muskel vor).
- Goldene Regel: Einzelne Grenzwerte nie isoliert deuten — immer gemeinsam mit Beschwerden, Vorwerten und Ärzt:in einordnen.

=== 2. MEIN EVIDENZBASIERTER WOCHENPLAN ===
- Schlaf & Zirkadianik: 7–8 h Schlaf, feste Aufstehzeit, 10 min Morgenlicht, abends kein Bildschirmlicht/Alkohol direkt vor dem Bett.
- Bewegung (WHO): 5 × 30 min zügiges Gehen/Radfahren (= 150 min moderat) + 2 × 25 min Ganzkörper-Krafttraining.
- Ernährung & Stress: Pflanzen- und ballaststoffbetont (≥ 30 g Ballaststoffe, Vollkorn, Gemüse, Hülsenfrüchte, Olivenöl/Nüsse, Protein), feste bildschirmfreie Erholungspausen & sozialer Rückhalt.

=== 3. NOTFALLKARTE 112 ===
- Bewusstlos → Eigenschutz, ansprechen, Kopf überstrecken, Atmung max. 10 s prüfen:
  * Normale Atmung → Stabile Seitenlage + 112 + Atmung weiter prüfen.
  * Keine normale Atmung (auch Schnappatmung!) → sofort 112 + AED holen lassen + Herzdruckmassage 30:2 (Brustmitte, 100–120/min, 5–6 cm tief) bis Rettungsdienst übernimmt.
- Schlaganfall (FAST): Face (Mundwinkel), Arms (Arm sinkt), Speech (Sprache verwaschen), Time = sofort 112! Uhrzeit notieren, nichts zu trinken geben.
- Herzinfarkt: Druck/Enge hinter dem Brustbein (> 5 min), Ausstrahlung, Kaltschweiß, Atemnot → sofort 112, Oberkörper hoch, Ruhe!
- Anaphylaxie: Atemnot, Schwellung im Hals, Kreislaufabfall nach Allergen → sofort 112 + Adrenalin-Autoinjektor sofort i.m. in die Außenseite des Oberschenkels.`,
    },
  };

  return [s4, s5, s6];
}
