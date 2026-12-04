/**
 * Curated offline Content Packs (Phase 2 of Merkora Add-ons):
 * Expands Case Studio, Lab Missions, Spoken Language Dialogs, and 1-click Starter Decks
 * without modifying the core base arrays. 100% pure & Node-safe.
 */
import type { AddonPackId } from './addons';
import type { CaseSpec } from './caseSim';
import type { LabMissionSpec } from './labMissions';
import type { LanguageDialogScenario } from './languageDialogs';

export const PACK_CASES: Partial<Record<AddonPackId, CaseSpec[]>> = {
  'pack-med-pro': [
    {
      id: 'pack-med-anaphylaxis',
      domain: 'medicine',
      difficulty: 'profi',
      title: 'Akute Atemnot nach Wespenstich im Biergarten',
      setting: 'Rettungsdienst · Einsatzort Stadtpark',
      patientBrief:
        'Eine 28-jährige Frau wurde vor 8 Minuten in den Unterarm gestochen. Jetzt klagt sie über Kloßgefühl im Hals, heisere Stimme, Juckreiz am ganzen Körper und Schwindel.',
      vitals: [
        { label: 'Blutdruck', value: '82 / 48 mmHg', alert: true },
        { label: 'Herzfrequenz', value: '128 / min', alert: true },
        { label: 'SpO₂', value: '90 %', alert: true },
        { label: 'Atemgeräusch', value: 'Inspiratorischer Stridor', alert: true },
      ],
      actions: [
        {
          id: 'a-skin',
          label: 'Haut & Rachen inspizieren',
          category: 'Untersuchung',
          cost: 1,
          relevant: true,
          finding: 'Generalisierte Urtikaria (Quaddeln) an Brust/Hals und beginnendes Lippenödem.',
        },
        {
          id: 'a-allergy',
          label: 'Allergiepass / Begleitperson fragen',
          category: 'Anamnese',
          cost: 1,
          relevant: true,
          finding: 'Insektengiftallergie bekannt; Notfall-Pen wurde heute zu Hause vergessen.',
        },
        {
          id: 'a-ausc',
          label: 'Lunge auskultieren',
          category: 'Untersuchung',
          cost: 1,
          relevant: true,
          finding: 'Exspiratorisches Giemen bds. und deutlicher Larynx-Stridor.',
        },
        {
          id: 'a-ct',
          label: 'Schädel-CT anfordern',
          category: 'Labor/Bild',
          cost: 3,
          relevant: false,
          finding: 'Verzögert vitale Notfalltherapie – akute Gefahr durch Atemwegsödem!',
        },
      ],
      diagnoses: [
        'Akute Anaphylaxie Grad III (mit Schock & Atemwegsobstruktion)',
        'Spannungspneumothorax links',
        'Panikattacke ohne somatische Beteiligung',
      ],
      correctDiagnosis: 0,
      therapies: [
        'Adrenalin i.m. sofort (Oberschenkel außen) + Sauerstoff + Volumengabe + Antihistaminikum/Kortikoid',
        'Nur ein kaltes Kühlpack auf den Stich legen und abwarten',
        'Patientin flach aufrecht laufen lassen und viel Wasser trinken lassen',
      ],
      correctTherapy: 0,
      explanation:
        'Stridor, Hypotonie (82/48 mmHg) und Urtikaria nach Allergenkontakt zeigen eine lebensbedrohliche Anaphylaxie Grad III: Adrenalin intramuskulär (0,5 mg Erwachsene) ist die wichtigste Sofortmaßnahme!',
    },
    {
      id: 'pack-med-hypo',
      domain: 'medicine',
      difficulty: 'basis',
      title: 'Zittern und Verwirrtheit vor der Vorlesung',
      setting: 'Campus-Sanitätsdienst · Morgens 08:30 Uhr',
      patientBrief:
        'Ein 22-jähriger Student mit Typ-1-Diabetes wirkt plötzlich wesensverändert, schwitzt stark, zittert an den Händen und gibt nur noch lallende Antworten.',
      vitals: [
        { label: 'Blutzucker', value: '34 mg/dl (1,9 mmol/l)', alert: true },
        { label: 'Herzfrequenz', value: '112 / min', alert: true },
        { label: 'Blutdruck', value: '132 / 78 mmHg' },
        { label: 'Bewusstsein', value: 'Somnolent (GCS 12)', alert: true },
      ],
      actions: [
        {
          id: 'h-bz',
          label: 'Kapillären Blutzucker sofort messen',
          category: 'Labor/Bild',
          cost: 1,
          relevant: true,
          finding: 'Kritische Hypoglykämie: 34 mg/dl!',
        },
        {
          id: 'h-meds',
          label: 'Nach Insulin & Frühstück fragen',
          category: 'Anamnese',
          cost: 1,
          relevant: true,
          finding: 'Mitbewohner berichtet: Morgen-Insulin gespritzt, aber wegen Zeitdruck nichts gegessen.',
        },
        {
          id: 'h-neuro',
          label: 'Schluckreflex & Vigilanz prüfen',
          category: 'Untersuchung',
          cost: 1,
          relevant: true,
          finding: 'Schlucken deutlich verlangsamt / Aspirationsgefahr bei Flüssigkeiten.',
        },
        {
          id: 'h-mrt',
          label: 'Wirbelsäulen-MRT',
          category: 'Labor/Bild',
          cost: 3,
          relevant: false,
          finding: 'Kein Hinweis auf Wirbelsäulentrauma.',
        },
      ],
      diagnoses: [
        'Schwere Hypoglykämie bei Typ-1-Diabetes',
        'Diabetische Ketoazidose (Hyperglykämie)',
        'Akute Appendizitis',
      ],
      correctDiagnosis: 0,
      therapies: [
        'Bei Bewusstseinsstörung KEIN Essen einflößen – i.v. Glucose 20 % / 40 % (oder Glukagon i.m./nasal)',
        'Sofort 10 Einheiten Normalinsulin nachspritzen',
        'Zum Ausnüchtern 2 Stunden allein schlafen lassen',
      ],
      correctTherapy: 0,
      explanation:
        'Unterzuckerung (< 40 mg/dl) macht adrenerge (Zittern, Kaltschweiß) und neuroglukopenische Symptome (Verwirrtheit). Bei fehlender sicherer Schluckfähigkeit droht Aspiration → Glucose i.v. oder Glukagon!',
    },
    {
      id: 'pack-med-stroke',
      domain: 'medicine',
      difficulty: 'mittel',
      title: 'Plötzlicher Sprachverlust beim Frühstück',
      setting: 'Notaufnahme · Stroke Unit Aufnahme',
      patientBrief:
        'Eine 67-jährige Rentnerin konnte vor 35 Minuten plötzlich die Kaffeetasse nicht mehr mit der rechten Hand greifen. Der rechte Mundwinkel hängt herab, Worte klingen verwaschen.',
      vitals: [
        { label: 'Blutdruck', value: '176 / 95 mmHg', alert: true },
        { label: 'Blutzucker', value: '110 mg/dl' },
        { label: 'Symptombeginn', value: 'vor 35 Min.', alert: true },
        { label: 'FAST-Score', value: 'F+, A+, S+', alert: true },
      ],
      actions: [
        {
          id: 's-fast',
          label: 'FAST-Test (Face, Arms, Speech, Time)',
          category: 'Untersuchung',
          cost: 1,
          relevant: true,
          finding: 'Rechtsseitige Fazialisparese, Armhalteversuch mit Absinken rechts, Dysarthrie.',
        },
        {
          id: 's-ct',
          label: 'Sofortiges cCT ohne Kontrastmittel',
          category: 'Labor/Bild',
          cost: 1,
          relevant: true,
          finding: 'Keine intrakranielle Blutung sichtbar → Ischämischer Schlaganfall im Lyse-Zeitfenster!',
        },
        {
          id: 's-med',
          label: 'Antikoagulation (Marcumar/DOAK) erfragen',
          category: 'Anamnese',
          cost: 1,
          relevant: true,
          finding: 'Keine oralen Antikoagulanzien, keine OP in den letzten 4 Wochen.',
        },
        {
          id: 's-ergo',
          label: 'Belastungs-EKG auf Fahrrad',
          category: 'Labor/Bild',
          cost: 3,
          relevant: false,
          finding: 'Kontraindiziert in der Akutphase eines Schlaganfalls.',
        },
      ],
      diagnoses: [
        'Akuter ischämischer Schlaganfall (linkshemisphärisch, Zeitfenster < 4,5 h)',
        'Spannungskopfschmerz',
        'Periphere Fazialisparese ohne ZNS-Beteiligung',
      ],
      correctDiagnosis: 0,
      therapies: [
        'Nach Blutungsausschluss im cCT: sofortige systemische Thrombolyse (Stroke Unit)',
        'Sofort Blutdruck aggressiv unter 100 mmHg systolisch senken',
        'Termin beim Hausarzt in 3 Tagen vereinbaren',
      ],
      correctTherapy: 0,
      explanation:
        '„Time is Brain“: Bei FAST-Positivität muss als erstes im cCT zwischen Blutung und Ischämie unterschieden werden, um innerhalb des 4,5h-Fensters eine Lyse zu ermöglichen.',
    },
  ],
  'pack-law-dach': [
    {
      id: 'pack-law-error',
      domain: 'law',
      difficulty: 'basis',
      title: 'Vertippt im Online-Shop (120 € statt 1.200 €)',
      setting: 'Zivilrecht · § 119 I Alt. 2 BGB / Anfechtung',
      area: 'BGB AT',
      facts:
        'Händler H möchte einen Laptop für 1.200 € einstellen, vergisst bei der Eingabe aber eine Null und listet ihn für 120 €. Studentin K bestellt sofort. Zwei Stunden später bemerkt H den Tippfehler und schreibt K: „Sorry, Tippfehler – das Gerät kostet 1.200 €, ich fechte den Vertrag an.“',
      normTitle: '§ 119 Abs. 1 BGB – Anfechtbarkeit wegen Irrtums',
      normText:
        '„Wer bei der Abgabe einer Willenserklärung über deren Inhalt im Irrtum war oder eine Erklärung dieses Inhalts überhaupt nicht abgeben wollte, kann die Erklärung anfechten, wenn anzunehmen ist, dass er sie bei Kenntnis der Sachlage und bei verständiger Würdigung des Falles nicht abgegeben haben würde.“',
      correctSteps: [
        '1. Wirksame Anfechtungserklärung (§ 143 I BGB)',
        '2. Anfechtungsgrund: Erklärungsirrtum (§ 119 I Alt. 2 BGB)',
        '3. Kausalität (subjektive & objektive Erheblichkeit)',
        '4. Unverzüglichkeit (§ 121 I BGB) & Rechtsfolge (§ 142 I BGB)',
      ],
      questions: [
        {
          prompt: 'Welcher Irrtum liegt beim Vergessen einer Null (120 € statt 1.200 €) genau vor?',
          options: [
            'Erklärungsirrtum (§ 119 I Alt. 2 BGB) – Vertippen / Versprechen',
            'Motivirrtum über die zukünftige Preisentwicklung',
            'Arglistige Täuschung (§ 123 BGB)',
          ],
          correct: 0,
          why: 'Wer 1.200 € tippen will und „120 €“ schreibt, wollte eine Erklärung dieses Inhalts überhaupt nicht abgeben = Erklärungsirrtum.',
        },
        {
          prompt: 'Muss K nun möglicherweise Schadensersatz leisten oder H an K?',
          options: [
            'H haftet K ggf. auf das negative Interesse (§ 122 I BGB), außer K kannte/musste den Irrtum erkennen (§ 122 II BGB)',
            'K schuldet H 1.080 € Vertragsstrafe',
            'Der Vertrag wird automatisch auf 660 € angepasst',
          ],
          correct: 0,
          why: 'Nach § 122 I BGB ersetzt der Anfechtende den Vertrauensschaden – es sei denn, der Preis (120 € für 1.200 €-Laptop) war für K erkennbar fehlerhaft (§ 122 II BGB).',
        },
      ],
      explanation:
        'Der Vertipper begründet einen Erklärungsirrtum nach § 119 I Alt. 2 BGB. Die unverzügliche (§ 121 BGB) Anfechtung macht den Kaufvertrag ex tunc nichtig (§ 142 I BGB).',
    },
    {
      id: 'pack-law-tort',
      domain: 'law',
      difficulty: 'mittel',
      title: 'Unachtsamer Radfahrer auf dem Campus',
      setting: 'Schuldrecht BT · § 823 Abs. 1 BGB Deliktsrecht',
      area: 'Deliktsrecht',
      facts:
        'Student R schaut beim Radfahren auf dem Gehweg auf sein Smartphone, übersieht Kommilitonin G und stößt sie um. Dabei bricht sich G den linken Arm und ihr Brille im Wert von 280 € zerspringt.',
      normTitle: '§ 823 Abs. 1 BGB – Schadensersatzpflicht',
      normText:
        '„Wer vorsätzlich oder fahrlässig das Leben, den Körper, die Gesundheit, die Freiheit, das Eigentum oder ein sonstiges Recht eines anderen widerrechtlich verletzt, ist dem anderen zum Ersatz des daraus entstehenden Schadens verpflichtet.“',
      correctSteps: [
        '1. Rechtsgutsverletzung (Körper/Gesundheit & Eigentum)',
        '2. Verletzungshandlung & Haftungsbegründende Kausalität',
        '3. Rechtswidrigkeit & Verschulden (Fahrlässigkeit, § 276 II BGB)',
        '4. Schaden & Haftungsausfüllende Kausalität (§§ 249 ff. BGB)',
      ],
      questions: [
        {
          prompt: 'Welche Rechtsgüter des § 823 I BGB sind im Sachverhalt verletzt?',
          options: [
            'Körper/Gesundheit (Armbruch) und Eigentum (zerbrochene Brille)',
            'Nur das allgemeine Persönlichkeitsrecht',
            'Nur ein reiner Vermögensschaden ohne Rechtsgutsverletzung',
          ],
          correct: 0,
          why: 'Armbruch = Körper-/Gesundheitsverletzung; zerstörte Brille = Eigentumsverletzung.',
        },
        {
          prompt: 'Wie wird der Schuldmaßstab von R (Blick aufs Handy beim Radeln) juristisch eingeordnet?',
          options: [
            'Fahrlässigkeit (§ 276 II BGB) – Außerachtlassen der im Verkehr erforderlichen Sorgfalt',
            'Höhere Gewalt ohne Verschulden',
            'Rechtfertigung durch Notwehr (§ 227 BGB)',
          ],
          correct: 0,
          why: 'Wer im Straßenverkehr auf sein Handy schaut, verletzt objektiv und subjektiv die erforderliche Sorgfalt (§ 276 II BGB).',
        },
      ],
      explanation:
        '§ 823 I BGB trennt strikt zwischen Rechtsgutsverletzung (Körper/Eigentum), Rechtswidrigkeit (indiziert), Verschulden (Fahrlässigkeit) und Ersatzumfang (§ 249 BGB inkl. Schmerzensgeld § 253 II BGB).',
    },
    {
      id: 'pack-law-withdrawal',
      domain: 'law',
      difficulty: 'profi',
      title: 'Defekte Espressomaschine & Nachfrist',
      setting: 'Kaufrecht DE/CH · § 323 BGB / Art. 107 OR',
      area: 'Leistungsstörungen',
      facts:
        'Käufer K kauft eine neue Espressomaschine für 600 €, deren Heizblock von Anfang an nicht heizt. K fordert Verkäufer V schriftlich mit Frist von 14 Tagen zur Reparatur auf. V reagiert gar nicht und lässt die Frist verstreichen. Jetzt verlangt K sein Geld zurück.',
      normTitle: '§ 323 Abs. 1 BGB (vgl. Art. 107 ff. OR)',
      normText:
        '„Erbringt bei einem gegenseitigen Vertrag der Schuldner eine fällige Leistung nicht oder nicht vertragsgemäß, so kann der Gläubiger, wenn er dem Schuldner erfolglos eine angemessene Frist zur Leistung oder Nacherfüllung bestimmt hat, vom Vertrag zurücktreten.“',
      correctSteps: [
        '1. Rücktrittserklärung (§ 349 BGB) & wirksamer Kaufvertrag',
        '2. Rücktrittsgrund: Sachmangel (§§ 437 Nr. 2, 434 BGB)',
        '3. Erfolgloser Ablauf einer angemessenen Frist zur Nacherfüllung',
        '4. Kein Ausschluss & Rechtsfolge: Rückgewährschuldverhältnis (§ 346 I BGB)',
      ],
      questions: [
        {
          prompt: 'Warum durfte K nicht sofort am ersten Tag zurücktreten, sondern musste eine Frist setzen?',
          options: [
            'Vorrang der Nacherfüllung („Recht zur zweiten Andienung“ des Verkäufers)',
            'Weil Espressomaschinen vom Rücktrittsrecht ausgeschlossen sind',
            'Weil unter 1.000 € erst nach 6 Monaten zurückgetreten werden kann',
          ],
          correct: 0,
          why: 'Sowohl im deutschen BGB (§ 323 I) als auch im Schweizer OR (Art. 107 I) gilt grundsätzlich das Erfordernis der angemessenen Nachfrist.',
        },
        {
          prompt: 'Was passiert rechtlich nach dem wirksamen Rücktritt gemäß § 346 I BGB?',
          options: [
            'Zug-um-Zug-Rückabwicklung: K gibt die defekte Maschine zurück, V erstattet 600 €',
            'K behält Maschine und Geld',
            'Der Vertrag läuft als Miete weiter',
          ],
          correct: 0,
          why: 'Durch Rücktritt wandelt sich der Kaufvertrag in ein Rückgewährschuldverhältnis (§§ 346, 348 BGB).',
        },
      ],
      explanation:
        'Das Zusammenspiel aus § 437 Nr. 2, § 323 I und § 346 I BGB sichert erst die zweite Chance des Verkäufers (Fristsetzung) und danach die klare Rückabwicklung Zug um Zug.',
    },
  ],
};

export const PACK_MISSIONS: Partial<Record<AddonPackId, LabMissionSpec[]>> = {
  'pack-cyber-it': [
    {
      id: 'pack-it-dmz-harden',
      kind: 'network',
      domain: 'cs',
      difficulty: 'basis',
      title: 'DMZ-Härtung: HTTP (80) sperren & HTTPS prüfen',
      brief: 'Im Firmennetz mit DMZ ist Port 80 (unverschlüsseltes HTTP) noch offen. Sperre Port 80 an der DMZ-Firewall, während HTTPS (443) zum DMZ-Webserver weiter funktioniert.',
      hint: 'Klicke die DMZ-Firewall an und füge Port 80 zur Blockliste hinzu (Port 22 bleibt blockiert, 443 offen).',
      presetIndex: 1,
      initPatch: { firewallBlockedPorts: [22] },
      checks: [
        { label: 'Unverschlüsseltes HTTP (80) wird blockiert', action: 'http', from: 'pc1', to: 'dmz_web', expectOk: false },
        { label: 'Verschlüsseltes HTTPS (443) zum DMZ-Webserver läuft', action: 'https', from: 'pc1', to: 'dmz_web', expectOk: true },
      ],
    },
    {
      id: 'pack-it-subnet-heal',
      kind: 'network',
      domain: 'cs',
      difficulty: 'mittel',
      title: 'Gateway-Ausfall zwischen zwei Subnetzen beheben',
      brief: 'Die Verbindung zwischen Switch A und dem Gateway-Router (b3) ist ausgefallen. Repariere die Leitung, sodass Subnetz A wieder Subnetz B pingen kann, der ARP-Broadcast aber weiterhin am Router stoppt.',
      hint: 'Aktiviere im Netzwerk-Plan das unterbrochene Kabel b3 zwischen Switch A und Gateway-Router.',
      presetIndex: 2,
      initPatch: { disableLinkId: 'b3' },
      checks: [
        { label: 'PC A1 erreicht PC B1 über den Router per Ping', action: 'ping', from: 'pc1', to: 'pc3', expectOk: true },
        { label: 'ARP-Broadcast bleibt korrekt im Subnetz A', action: 'broadcast', from: 'pc1', expectOk: true, mustStopAtRouter: true },
      ],
    },
    {
      id: 'pack-it-alarm-gate',
      kind: 'logic',
      domain: 'cs',
      difficulty: 'basis',
      title: 'Sicherheits-Alarmanlage (Zwei-Faktor-Gatter)',
      brief: 'Ein Tresorraum soll NUR dann ein Freigabesignal (1) senden, wenn Schlüsselkarte A UND PIN B gleichzeitig aktiv (1) sind. Wähle das passende Einzelgatter!',
      hint: 'Nur 1 bei (1, 1) → klassisches UND-Gatter (AND).',
      singleGateOnly: true,
      outNames: ['OPEN'],
      gateChoices: ['AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR'],
      targetRows: [
        { ins: [0, 0], outs: [0] },
        { ins: [0, 1], outs: [0] },
        { ins: [1, 0], outs: [0] },
        { ins: [1, 1], outs: [1] },
      ],
    },
  ],
};

export const PACK_DIALOGS: Partial<Record<AddonPackId, LanguageDialogScenario[]>> = {
  'pack-lang-travel': [
    {
      id: 'pack-dlg-en-hotel',
      lang: 'en',
      title: 'Hotel Check-in & Room Issue',
      level: 'A2–B1',
      situation: 'Du checkst spät abends in einem Hotel in Edinburgh ein und klärst Frühstück & ein ruhiges Zimmer.',
      turns: [
        {
          id: 'ht1',
          speaker: 'Receptionist',
          promptText: 'Good evening! Welcome to the Royal Mile Hotel. Do you have a reservation?',
          translation: 'Guten Abend! Willkommen. Haben Sie eine Reservierung?',
          userGoal: 'Bestätige deine Reservierung und nenne deinen Namen.',
          keywords: [['yes', 'have', 'reservation', 'booked', 'name']],
          sampleAnswer: 'Good evening! Yes, I have a reservation under the name Weber.',
          starterChips: ['Yes, I have a reservation.', 'Hello, I booked a room for two nights.', 'Yes, my name is …'],
        },
        {
          id: 'ht2',
          speaker: 'Receptionist',
          promptText: 'Found it! Would you like breakfast included tomorrow morning?',
          translation: 'Gefunden! Möchten Sie morgen früh Frühstück dazubuchen?',
          userGoal: 'Sage, dass du Frühstück möchtest, und frage nach der Uhrzeit.',
          keywords: [['breakfast', 'yes', 'please'], ['time', 'when', 'start', 'open']],
          sampleAnswer: 'Yes, please! What time does breakfast start?',
          starterChips: ['Yes, please! When does breakfast start?', 'Yes, I would like breakfast. What time is it?'],
        },
        {
          id: 'ht3',
          speaker: 'Receptionist',
          promptText: 'From 7 to 10 a.m. Is there anything else I can help you with?',
          translation: 'Von 7 bis 10 Uhr. Kann ich Ihnen sonst noch behilflich sein?',
          userGoal: 'Frage höflich nach dem WLAN-Passwort oder einem ruhigen Zimmer.',
          keywords: [['wifi', 'password', 'quiet', 'room', 'thank', 'thanks']],
          sampleAnswer: 'Could I have the Wi-Fi password, please? Thank you!',
          starterChips: ['Could I have the Wi-Fi password, please?', 'Is it a quiet room? Thank you!'],
        },
      ],
    },
    {
      id: 'pack-dlg-fr-pharmacy',
      lang: 'fr',
      title: 'À la pharmacie',
      level: 'A2–B1',
      situation: 'Du hast leichte Kopfschmerzen in Lyon und bittest in der Apotheke um Hilfe.',
      turns: [
        {
          id: 'ph1',
          speaker: 'Pharmacienne',
          promptText: 'Bonjour ! Je peux vous aider ?',
          translation: 'Guten Tag! Kann ich Ihnen helfen?',
          userGoal: 'Begrüße höflich und sage, dass du Kopfschmerzen („mal à la tête“) hast.',
          keywords: [['bonjour', 'mal', 'tete', 'tête', 'medicament', 'médicament']],
          sampleAnswer: 'Bonjour ! J’ai mal à la tête, je voudrais quelque chose contre la douleur.',
          starterChips: ['Bonjour ! J’ai mal à la tête.', 'Bonjour, auriez-vous quelque chose pour le mal de tête ?'],
        },
        {
          id: 'ph2',
          speaker: 'Pharmacienne',
          promptText: 'Avez-vous des allergies ou prenez-vous d’autres médicaments ?',
          translation: 'Haben Sie Allergien oder nehmen Sie andere Medikamente?',
          userGoal: 'Antworte (keine Allergien) und frage, wie oft man die Tabletten nimmt.',
          keywords: [['non', 'pas', 'allergie', 'combien', 'fois', 'prendre']],
          sampleAnswer: 'Non, aucune allergie. Combien de comprimés faut-il prendre par jour ?',
          starterChips: ['Non, je n’ai pas d’allergies.', 'Non, aucune. Comment dois-je le prendre ?'],
        },
        {
          id: 'ph3',
          speaker: 'Pharmacienne',
          promptText: 'Un comprimé toutes les six heures avec un grand verre d’eau. Cela fait 4,50 €.',
          translation: 'Eine Tablette alle sechs Stunden mit Wasser. Das macht 4,50 €.',
          userGoal: 'Bedanke dich freundlich und verabschiede dich.',
          keywords: [['merci', 'journee', 'journée', 'au revoir']],
          sampleAnswer: 'Merci beaucoup ! Bonne journée et au revoir.',
          starterChips: ['Merci beaucoup, bonne journée !', 'Merci, au revoir !'],
        },
      ],
    },
    {
      id: 'pack-dlg-es-train',
      lang: 'es',
      title: 'En la estación de tren',
      level: 'A1–A2',
      situation: 'Du möchtest am Bahnhof Atocha in Madrid ein Zugticket kaufen und das Gleis erfragen.',
      turns: [
        {
          id: 'tr1',
          speaker: 'Taquillero',
          promptText: '¡Buenos días! ¿A dónde viaja usted hoy?',
          translation: 'Guten Tag! Wohin reisen Sie heute?',
          userGoal: 'Kaufe ein Hin-und-Rück-Ticket oder Einzelticket nach Sevilla.',
          keywords: [['billete', 'sevilla', 'ida', 'vuelta', 'por favor', 'quiero']],
          sampleAnswer: 'Buenos días, quiero un billete de ida y vuelta a Sevilla, por favor.',
          starterChips: ['Un billete a Sevilla, por favor.', 'Quiero un billete de ida y vuelta a Sevilla.'],
        },
        {
          id: 'tr2',
          speaker: 'Taquillero',
          promptText: 'El próximo tren sale a las 11:30. ¿De qué andén quiere información?',
          translation: 'Der nächste Zug fährt um 11:30 Uhr. Brauchen Sie weitere Infos?',
          userGoal: 'Frage nach dem Gleis („andén“) und ob es pünktlich fährt.',
          keywords: [['anden', 'andén', 'que', 'qué', 'sale', 'gracias']],
          sampleAnswer: '¿De qué andén sale el tren? Muchas gracias.',
          starterChips: ['¿De qué andén sale, por favor?', '¿Desde qué andén sale el tren? Gracias.'],
        },
      ],
    },
    {
      id: 'pack-dlg-it-restaurant',
      lang: 'it',
      title: 'Al ristorante – Reklamieren & Bezahlen',
      level: 'A2–B1',
      situation: 'In einer Trattoria in Bologna wurde leider das falsche Gericht gebracht und du zahlst danach.',
      turns: [
        {
          id: 'it1',
          speaker: 'Cameriere',
          promptText: 'Ecco a Lei gli spaghetti alle vongole. Buon appetito!',
          translation: 'Hier sind Ihre Spaghetti mit Venusmuscheln. Guten Appetit!',
          userGoal: 'Erkläre höflich, dass du vegetarische Pasta (al pomodoro) bestellt hast.',
          keywords: [['scusi', 'scusa', 'ordinato', 'pomodoro', 'altro', 'non']],
          sampleAnswer: 'Mi scusi, ma io avevo ordinato la pasta al pomodoro.',
          starterChips: ['Mi scusi, ho ordinato la pasta al pomodoro.', 'Scusi, c’è stato un errore, avevo chiesto al pomodoro.'],
        },
        {
          id: 'it2',
          speaker: 'Cameriere',
          promptText: 'Oh, mi dispiace moltissimo! Glielo cambio subito. Tutto a posto adesso?',
          translation: 'Oh, tut mir sehr leid! Ich tausche es sofort. Jetzt alles gut?',
          userGoal: 'Sage, dass es sehr gut geschmeckt hat und bitte um die Rechnung („il conto“).',
          keywords: [['buono', 'ottimo', 'grazie', 'conto', 'per favore']],
          sampleAnswer: 'Tutto ottimo, grazie! Posso avere il conto, per favore?',
          starterChips: ['Sì, ottimo grazie! Il conto, per favore.', 'Grazie mille! Posso avere il conto?'],
        },
      ],
    },
  ],
};

export const PACK_STARTER_DECKS: Partial<
  Record<AddonPackId, { title: string; cards: { front: string; back: string }[] }>
> = {
  'pack-med-pro': {
    title: 'Notfallmedizin Kompakt (Profi-Pack)',
    cards: [
      { front: 'Anaphylaxie Grad III — Leitsymptom & Erstmaßnahme?', back: 'Stridor/Atemnot + Schock (Hypotonie) → sofort Adrenalin i.m. (Oberschenkel außen)!' },
      { front: 'Ab welchem Blutzucker spricht man klassisch von schwerer Hypoglykämie mit ZNS-Zeichen?', back: 'Unter ca. 40 mg/dl (2,2 mmol/l): bei Bewusstseinsstörung kein Essen/Trinken (Aspiration!), sondern Glucose i.v. oder Glukagon.' },
      { front: 'Wofür steht das Schlaganfall-Schema F.A.S.T.?', back: 'Face (hängender Mundwinkel), Arms (Armhalteversuch sinkt ab), Speech (verwaschene Sprache), Time (Notruf & Symptombeginn für cCT/Lyse < 4,5 h).' },
      { front: 'Warum vor Thrombolyse beim Schlaganfall IMMER zuerst ein natives cCT?', back: 'Ausschluss einer Hirnblutung! Bei Blutung wäre eine Thrombolyse lebensgefährlich.' },
    ],
  },
  'pack-law-dach': {
    title: 'Zivilrecht Prüfschemata (DE / CH / AT)',
    cards: [
      { front: 'Irrtumsanfechtung: Unterschied Inhaltsirrtum vs. Erklärungsirrtum (§ 119 I BGB)?', back: 'Inhaltsirrtum (Alt. 1): Man irrt über die Bedeutung des Gesagten. Erklärungsirrtum (Alt. 2): Man vertippt/verspricht sich unbewusst.' },
      { front: 'Rechtsfolge einer wirksamen Anfechtung (§ 142 I BGB)?', back: 'Das Rechtsgeschäft gilt als von Anfang an nichtig (ex tunc). Ggf. Vertrauensschaden nach § 122 BGB.' },
      { front: 'Grundschema § 823 Abs. 1 BGB (4 Prüfpunkte)?', back: '1. Rechtsgutsverletzung (Leben, Körper, Gesundheit, Freiheit, Eigentum, sonst. Recht) · 2. Handlung & Kausalität · 3. Rechtswidrigkeit · 4. Verschulden & Schaden.' },
      { front: 'Voraussetzung für den Rücktritt vom Kaufvertrag wegen Sachmangels (§ 323 I BGB / Art. 107 OR)?', back: 'Fällige, mangelhafte Leistung + erfolgloser Ablauf einer angemessenen Frist zur Nacherfüllung (Vorrang der Nacherfüllung).' },
    ],
  },
};

export function getExtraCases(installedIds: AddonPackId[]): CaseSpec[] {
  const out: CaseSpec[] = [];
  for (const id of installedIds) {
    const list = PACK_CASES[id];
    if (list) out.push(...list);
  }
  return out;
}

export function getExtraMissions(installedIds: AddonPackId[]): LabMissionSpec[] {
  const out: LabMissionSpec[] = [];
  for (const id of installedIds) {
    const list = PACK_MISSIONS[id];
    if (list) out.push(...list);
  }
  return out;
}

export function getExtraDialogs(installedIds: AddonPackId[]): LanguageDialogScenario[] {
  const out: LanguageDialogScenario[] = [];
  for (const id of installedIds) {
    const list = PACK_DIALOGS[id];
    if (list) out.push(...list);
  }
  return out;
}
