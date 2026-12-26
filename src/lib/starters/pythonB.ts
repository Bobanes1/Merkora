import type { Diagram } from '../diagram';
import type { Lesson, Stage } from '../skills';
import { makeLabelTask, makeSet } from './common';

/* ============================================================================
   SHARED DIAGRAMS (reused in figures & makeLabelTask)
   ============================================================================ */

const oopAnatomyDiagram: Diagram = {
  type: 'hierarchy',
  title: 'Klasse als Bauplan & konkrete Objekte (Instanzen)',
  root: 'class Buch (Bauplan)',
  children: [
    { label: 'Attribute (Daten)', children: ['self.titel', 'self.seiten'] },
    { label: 'Methoden (Verhalten)', children: ['__init__(self, ...)', 'ist_dick(self)'] },
    { label: 'Instanzen (Objekte)', children: ['b1 = Buch("Dune", 680)', 'b2 = Buch("Clean Code", 464)'] },
  ],
};

const filePipelineDiagram: Diagram = {
  type: 'flow',
  title: 'Sicherer Datei- & JSON-Ablauf mit with open(...)',
  steps: [
    'with open(pfad, encoding="utf-8")',
    'Inhalt zeilenweise oder per json/csv lesen',
    'Daten validieren & verarbeiten',
    'Context-Manager schließt Datei automatisch',
  ],
};

const generatorPipelineDiagram: Diagram = {
  type: 'flow',
  title: 'Lazy Generator-Pipeline (speicherschonend)',
  steps: [
    'Quelle liefert 1 Element',
    'yield pausiert & merkt Zustand',
    'Nächster Schritt per next()',
    'StopIteration am Ende',
  ],
};

const decoratorFlowDiagram: Diagram = {
  type: 'flow',
  title: 'Ablauf eines Python-Dekorators (@wrapper)',
  steps: [
    'Originalfunktion fn übergeben',
    'wrapper(*args, **kwargs) bauen',
    'Vorarbeit (z. B. Timer starten)',
    'Ergebnis = fn(*args, **kwargs)',
    'Nacharbeit & Ergebnis zurückgeben',
  ],
};

const apiResilienceDiagram: Diagram = {
  type: 'flow',
  title: 'Robuster HTTP-API-Aufruf in Python',
  steps: [
    'Request mit timeout senden',
    'Statuscode prüfen (2xx vs 4xx/5xx)',
    'JSON sicher parsen & Felder prüfen',
    'Fehler protokollieren / Fallback liefern',
  ],
};

/* ============================================================================
   EXTRA 4TH LESSONS FOR STAGES 1–3 (spy-l10, spy-l11, spy-l12)
   ============================================================================ */

export function buildPythonExtraStageLessons(now: number): {
  s1Extra: Lesson;
  s2Extra: Lesson;
  s3Extra: Lesson;
} {
  const s1Extra: Lesson = {
    id: 'spy-l10',
    title: 'Strings & Formatting vertiefen (Format-Specifier, split & join)',
    goal: 'Zahlen und Tabellen präzise mit f-Strings formatieren, Texte mit split/join zerlegen und erweitertes Slicing sicher einsetzen.',
    set: makeSet('spy-l10-set', now, {
      kind: 'java',
      topic: 'Fortgeschrittene Strings & f-String-Formatierung',
      intro: 'Echte Programme geben Preise auf zwei Nachkommastellen aus, zerlegen CSV-Zeilen und drehen oder bereinigen Texte mit wenigen Methoden.',
      style: 'classic',
      format: 'workshop',
      mission: {
        title: 'Kassenbon- & Text-Formatierer',
        role: 'Junior-Python-Entwickler:in',
        setting: 'Ein lokaler Buchladen möchte aus rohen Eingabezeilen saubere Preisschilder, Artikelnummern und Such-Slugs erzeugen.',
        goal: 'f-String-Format-Specifier, split/join, startswith/endswith und Slicing mit Schrittweite sicher kombinieren.',
      },
      glossary: [
        { term: 'Format-Specifier', def: 'Steuerzusatz hinter dem Doppelpunkt im f-String, z. B. `{preis:.2f}` für genau zwei Nachkommastellen.' },
        { term: 'split() / join()', def: 'Gegenspieler: `text.split(",")` zerlegt einen String in eine Liste; `",".join(liste)` fügt eine Liste wieder zu einem String zusammen.' },
        { term: 'Schrittweite (Step)', def: 'Dritter Wert im Slicing `text[start:ende:schritt]` — mit `[::-1]` kehrst du einen String um.' },
      ],
      hook: {
        title: 'Erst tippen: Was liefert " | ".join(["A", "B", "C"])?',
        text: 'Du hast eine Liste aus drei Wörtern und rufst diese Zeile auf:\n```python\nzeile = " | ".join(["A", "B", "C"])\n```\nWas steht danach in `zeile`?',
        analogy: 'Das Trennzeichen vor `.join(...)` wirkt wie Klebstoff, der nur *zwischen* je zwei Bauteilen aufgetragen wird.',
        check: {
          type: 'choice',
          q: 'Welchen Text liefert `" | ".join(["A", "B", "C"])`?',
          options: ['"A | B | C"', '" | A | B | C | "', '"ABC | "'],
          correct: 0,
          why: '`.join()` setzt den Trenner `" | "` genau *zwischen* die Elemente — niemals vor das erste oder hinter das letzte.',
        },
      },
      bites: [
        {
          title: 'Präzise f-Strings mit Format-Specifiern',
          text: 'Hinter einem Doppelpunkt im f-String steuerst du die exakte Darstellung: `{preis:.2f}` rundet auf **2 Nachkommastellen** (`12.5` → `"12.50"`), `{nr:04d}` füllt Ganzzahlen vorne auf 4 Stellen mit Nullen auf (`7` → `"0007"`), und `{quote:.1%}` formatiert eine Dezimalzahl direkt als Prozentwert (`0.845` → `"84.5%"`). Für Tabellen sorgen `{name:<10}` (linksbündig) und `{betrag:>8.2f}` (rechtsbündig) für gerade Spalten.',
          analogy: 'Wie Formatvorlagen in einer Kassenbon-Maschine: Der Wert bleibt eine echte Zahl, nur sein gedrucktes Kleid wird passgenau geschneidert.',
          takeaway: '`:.2f` für Beträge, `:04d` für feste Nummern, `:.1%` für Prozente, `<` / `>` für Spaltenausrichtung.',
          pitfall: 'Verwechsle nicht `round(12.5, 2)` (bleibt `12.5`) mit `f"{12.5:.2f}"` (erzeugt wirklich `"12.50"` mit schließender Null)!',
          figure: 0,
          check: {
            type: 'choice',
            q: 'Was liefert `f"{9.5:.2f}"` in Python?',
            options: ['"9.50"', '"9.5"', '"09.50"'],
            correct: 0,
            why: '`:.2f` formatiert jede Zahl als Fließkommazahl mit exakt zwei Nachkommastellen → `"9.50"`.',
          },
        },
        {
          title: 'Texte zerlegen mit split() & verbinden mit join()',
          text: 'Mit `zeile.split(",")` zerlegst du `"Ada,21,Zürich"` in die Liste `["Ada", "21", "Zürich"]`. Ohne Argument trennt `text.split()` an beliebigen Leerzeichen und schluckt doppelte Abstände automatisch. Der Gegenspieler ist `trenner.join(liste)`: `"-".join(["py", "kurs", "1"])` liefert `"py-kurs-1"`. Wichtig: `.join()` wird auf dem **Trennzeichen** aufgerufen, und alle Elemente der Liste müssen Strings (`str`) sein.',
          analogy: '`split` schneidet eine Perlenkette an jedem Knoten in einzelne Perlen; `join` fädelt sie mit einem neuen Band wieder auf.',
          takeaway: '`text.split(trenner)` → Liste aus Strings; `trenner.join(liste)` → ein zusammengefügter String.',
          pitfall: '`", ".join([1, 2, 3])` wirft einen `TypeError`, weil Zahlen erst mit `str(x)` in Strings verwandelt werden müssen.',
          check: {
            type: 'tf',
            statement: '`"a  b   c".split()` (ohne Argument) ignoriert mehrfache Leerzeichen und liefert `["a", "b", "c"]`.',
            answer: true,
            why: 'Genau! Ohne Trennzeichen-Argument spaltet `.split()` an beliebig langen Whitespace-Folgen und entfernt Ränder gleich mit.',
          },
        },
        {
          title: 'Prüfmethoden & Slicing mit Schrittweite',
          text: 'Statt mühsam Teiltexte per Index zu vergleichen, nutzt du lesbare Prüfmethoden: `datei.endswith(".csv")`, `url.startswith("https://")`, `code.isdigit()` oder `text.find("py")` (liefert den Startindex oder `-1`, falls nichts gefunden). Beim Slicing kannst du einen dritten Wert als **Schrittweite** angeben: `wort[::2]` nimmt jedes zweite Zeichen, und `wort[::-1]` dreht den gesamten Text elegant um (`"Python"[::-1]` → `"nohtyP"`).',
          analogy: 'Slicing mit Schrittweite `-1` ist wie ein Film, den du rückwärts abspielst.',
          takeaway: '`startswith`/`endswith` prüfen Präfix/Suffix klarer als Indizes; `[::-1]` kehrt Sequenzen um.',
          check: {
            type: 'gap',
            prompt: 'Welcher Ausdruck dreht den String `wort` komplett um?',
            answer: ['wort[::-1]'],
            options: ['wort[::-1]', 'wort[-1:0]', 'wort[::2]', 'wort[1:]'],
            why: 'Die Schrittweite `-1` ohne Start- und Endgrenze läuft vom letzten Zeichen rückwärts bis zum ersten.',
          },
        },
      ],
      figures: [
        {
          caption: 'Die wichtigsten f-String-Format-Specifier im kompakten Überblick.',
          diagram: {
            type: 'table',
            title: 'f-String Format-Specifier',
            headers: ['Format', 'Beispiel', 'Ergebnis'],
            rows: [
              [':.2f', 'f"{7.5:.2f}"', '"7.50"'],
              [':04d', 'f"{42:04d}"', '"0042"'],
              [':.1%', 'f"{0.256:.1%}"', '"25.6%"'],
              [':>6', 'f"{"Hi":>6}"', '"    Hi"'],
            ],
          },
        },
      ],
      example: {
        problem: 'Baue aus einer rohen Titelzeile `"  Python   Kurs 2026  "` einen sauberen URL-Slug `"python-kurs-2026"`.',
        steps: [
          'Text mit `.lower()` kleinschreiben',
          'Mit `.split()` ohne Argument an allen Leerzeichen sauber in Wörter zerlegen',
          'Wörter mit `"-".join(teile)` durch Bindestriche verbinden',
        ],
        code: 'def make_slug(titel):\n    teile = titel.lower().split()\n    return "-".join(teile)',
        checkpoint: {
          afterStep: 1,
          question: 'Warum ist `.split()` ohne Argument hier besser als `.split(" ")`?',
          options: [
            'Weil `.split()` mehrfache Leerzeichen und Rand-Leerzeichen automatisch schluckt',
            'Weil `.split(" ")` in Python verboten ist',
            'Weil `.split()` automatisch alles großschreibt',
          ],
          correct: 0,
          explain: 'Bei `"  Python   Kurs  ".split(" ")` entstünden viele leere Strings `""`, die zu `"--python---kurs--"` führten.',
        },
      },
      program: {
        lang: 'python',
        code: 'roh = "  Tee ; Kaffee ; Kakao "\nartikel = [x.strip() for x in roh.split(";")]\nbon = f"{artikel[0]}: {4.5:.2f} CHF"\nanzahl = len(artikel)',
        output: 'bon -> "Tee: 4.50 CHF", anzahl -> 3',
        trace: [
          { line: 1, vars: { roh: '"  Tee ; Kaffee ; Kakao "' }, note: 'Roher CSV/Semikolon-Text mit Leerzeichen.' },
          { line: 2, vars: { artikel: '["Tee", "Kaffee", "Kakao"]' }, note: 'split(";") zerlegt in 3 Teile, strip() säubert jedes Element.' },
          { line: 3, vars: { bon: '"Tee: 4.50 CHF"' }, note: ':.2f formatiert 4.5 exakt mit zwei Nachkommastellen.' },
          { line: 4, vars: { anzahl: '3' }, note: 'Es wurden 3 Artikel erkannt.' },
        ],
      },
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Preisschild formatieren',
          task: 'Schreibe `preisschild(artikel, preis)`, die `f"{artikel.strip()}: {preis:.2f} EUR"` zurückgibt.',
          starter: 'def preisschild(artikel, preis):\n    # Nutze .strip() und :.2f im f-String\n    return ""\n',
          tests: [
            { call: 'preisschild("  Buch ", 12.5)', expected: "'Buch: 12.50 EUR'" },
            { call: 'preisschild("Stift", 3)', expected: "'Stift: 3.00 EUR'" },
          ],
          hints: ['Setze `:.2f` direkt hinter `preis` in die geschweiften Klammern: `{preis:.2f}`.'],
          solution: 'def preisschild(artikel, preis):\n    return f"{artikel.strip()}: {preis:.2f} EUR"',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'URL-Slug aus Überschrift bauen',
          task: 'Schreibe `make_slug(titel)`, die einen Titel kleinschreibt, an Leerzeichen mit `.split()` zerlegt und mit `"-"` per `.join()` verbindet.',
          starter: 'def make_slug(titel):\n    # Zerlegen und mit "-" verbinden\n    return ""\n',
          tests: [
            { call: 'make_slug("  Hallo   Welt  ")', expected: "'hallo-welt'" },
            { call: 'make_slug("Python 3 Kurs")', expected: "'python-3-kurs'" },
          ],
          hints: ['Nutze `"-".join(titel.lower().split())`.'],
          solution: 'def make_slug(titel):\n    return "-".join(titel.lower().split())',
        },
        {
          type: 'classify',
          afterBite: 1,
          prompt: 'Ordne jeden Python-Ausdruck dem Ergebnis-Typ zu.',
          groups: ['Liefert Liste (list)', 'Liefert String (str)', 'Liefert Wahrheitswert (bool)'],
          items: [
            { text: '"a,b,c".split(",")', group: 0 },
            { text: '"-".join(["x", "y"])', group: 1 },
            { text: '"report.csv".endswith(".csv")', group: 2 },
            { text: '"Hallo Welt".split()', group: 0 },
            { text: 'f"{7:03d}"', group: 1 },
            { text: '"https://x.ch".startswith("https")', group: 2 },
          ],
          hints: ['`.split()` liefert immer eine Liste, `.join()` und f-Strings liefern Text, `startswith`/`endswith` liefern `bool`.'],
        },
        {
          type: 'spotError',
          prompt: 'Warum wirft dieser Code in Zeile 2 einen `TypeError`?',
          steps: [
            'zahlen = [10, 20, 30]',
            'text = ", ".join(zahlen)',
            'print(text)',
          ],
          errorIndex: 1,
          fixes: [
            '`.join()` erwartet Strings, keine `int`-Zahlen — man muss erst `[str(z) for z in zahlen]` übergeben.',
            'Vor `.join()` darf kein Leerzeichen im Trenner `", "` stehen.',
            'Listen dürfen in Python nicht `zahlen` heißen.',
          ],
          correctFix: 0,
          hints: ['Welchen Datentyp haben die Elemente in `zahlen`?'],
          explain: '`str.join()` verbindet ausschließlich Strings. Mit `", ".join(str(z) for z in zahlen)` klappt es sofort.',
        },
        {
          type: 'cloze',
          prompt: 'Ergänze den Format-Specifier für 4-stellige Bestellnummern mit führenden Nullen und den Umkehr-Slice.',
          text: 'code = f"ORD-{nr:{{1}}}"\nrueckwaerts = wort[{{2}}]',
          gaps: [['04d'], ['::-1']],
          distractors: ['.2f', '::2'],
          hints: ['Führende Nullen auf 4 Stellen: `04d`. Rückwärts-Slicing: `::-1`.'],
        },
      ],
    }),
  };

  const s2Extra: Lesson = {
    id: 'spy-l11',
    title: 'Sets, Mengenoperationen & verschachtelte Datenstrukturen',
    goal: 'Duplikate mit Sets blitzschnell entfernen, Mengen schneiden/vereinigen und verschachtelte Listen & Dictionaries sauber navigieren.',
    set: makeSet('spy-l11-set', now, {
      kind: 'java',
      topic: 'Sets & verschachtelte Datenstrukturen in Python',
      intro: 'Echte Daten sind selten flach: Tags ohne Duplikate gehören in Sets, und Tabellen oder JSON-Antworten bestehen aus verschachtelten Listen und Dictionaries.',
      style: 'classic',
      format: 'story',
      mission: {
        title: 'Tag-Analyse & Kurs-Datenbank',
        role: 'Data-Engineer',
        setting: 'Zwei Nutzer-Gruppen haben Interessen-Tags gewählt, und eine Kurs-API liefert verschachtelte Teilnehmer-Datensätze.',
        goal: 'Gemeinsame Interessen per Set-Schnittmenge berechnen und verschachtelte Strukturen sicher auswerten.',
      },
      glossary: [
        { term: 'Set (Menge)', def: 'Ungeordnete Sammlung eindeutiger Elemente in `{1, 2, 3}` (leeres Set: `set()`). Duplikate fallen automatisch weg.' },
        { term: 'Schnittmenge (&)', def: 'Elemente, die in *beiden* Sets vorkommen: `a & b`.' },
        { term: 'Verschachtelung', def: 'Container in Containern, z. B. eine Liste von Dictionaries (`[{"name": "Ada", "noten": [5, 6]}]`).' },
      ],
      hook: {
        title: 'Erst tippen: Wie lang ist set([1, 2, 2, 3, 3, 3])?',
        text: 'Du wandelst eine Liste mit Doppelungen in ein Python-Set um:\n```python\neindeutig = set([1, 2, 2, 3, 3, 3])\n```\nWas liefert `len(eindeutig)`?',
        analogy: 'Wie eine Gästeliste ohne doppelte Einträge: Steht derselbe Name dreimal auf dem Zettel, zählt die Person trotzdem nur einmal.',
        check: {
          type: 'choice',
          q: 'Welchen Wert hat `len(set([1, 2, 2, 3, 3, 3]))`?',
          options: ['3', '6', '2'],
          correct: 0,
          why: 'Ein `set` speichert jeden eindeutigen Wert nur genau einmal → `{1, 2, 3}` hat die Länge `3`.',
        },
      },
      bites: [
        {
          title: 'Sets: Eindeutige Elemente & blitzschnelle Suche',
          text: 'Ein **Set** speichert nur **eindeutige** Werte ohne feste Reihenfolge: `tags = {"python", "data", "ai"}`. Ein leeres Set erzeugst du zwingend mit `set()`, denn `{}` erzeugt immer ein leeres **Dictionary**! Der große Pluspunkt von Sets: `wert in mein_set` prüft dank Hash-Tabelle in konstanter Zeit $O(1)$ statt die ganze Liste durchzugehen.',
          analogy: 'Eine Liste durchsuchen ist wie einen Stapel Zettel einzeln durchblättern; ein Set ist wie ein alphabetisches Register mit direktem Griff.',
          takeaway: 'Keine Duplikate & super schnelles `in` → `set`; leeres Set immer mit `set()` erstellen!',
          pitfall: 'Schreibe für ein leeres Set niemals `s = {}` — das erstellt ein `dict`, bei dem `s.add(1)` mit `AttributeError` abstürzt!',
          figure: 0,
          check: {
            type: 'choice',
            q: 'Wie erstellst du in Python ein leeres Set?',
            options: ['set()', '{}', '[]'],
            correct: 0,
            why: '`{}` ist in Python immer ein leeres Dictionary (`dict`). Nur `set()` erzeugt eine leere Menge.',
          },
        },
        {
          title: 'Mengenoperationen: Vereinigung, Schnitt & Differenz',
          text: 'Mit zwei Sets `a = {"py", "sql", "git"}` und `b = {"sql", "js", "git"}` beantwortest du Vergleichsfragen in einem Zeichen: **Vereinigung** `a | b` (alle aus `a` oder `b`), **Schnittmenge** `a & b` (`{"sql", "git"}` — in beiden vorhanden) und **Differenz** `a - b` (`{"py"}` — nur in `a`, nicht in `b`). Das ersetzt ganze verschachtelte `for`-Schleifen!',
          analogy: 'Denk an zwei überlappende Kreise (Venn-Diagramm): `&` ist die gemeinsame Mitte, `|` sind beide Kreise zusammen, `-` schneidet den zweiten Kreis weg.',
          takeaway: '`|` = oder (alle), `&` = und (gemeinsam), `-` = ohne (Differenz).',
          check: {
            type: 'choice',
            q: 'Was ergibt `{1, 2, 3} - {2, 3, 4}` in Python?',
            options: ['{1}', '{4}', '{1, 4}'],
            correct: 0,
            why: 'Die Differenz `a - b` behält nur Elemente aus `a`, die *nicht* in `b` vorkommen → `{1}`.',
          },
        },
        {
          title: 'Verschachtelte Datenstrukturen Schritt für Schritt lesen',
          text: 'Reale Daten kombinieren Container: Eine **Liste von Dictionaries** bildet Tabellen ab (`users = [{"name": "Ada", "kurse": ["Python", "SQL"]}]`), ein **Dictionary mit Listen** bildet Gruppierungen ab (`gruppen = {"A": ["Mia", "Ben"]}`). Du greifst einfach von außen nach innen zu: `users[0]["kurse"][1]` liefert `"SQL"`. Bei unsicheren Feldern schützt `.get("kurse", [])` vor einem `KeyError`.',
          analogy: 'Wie ein Aktenschrank: Zuerst Schublade (`users[0]`), dann Ordner (`["kurse"]`), dann das zweite Blatt (`[1]`).',
          takeaway: 'Verschachtelte Zugriffe liest du streng von links nach rechts — Schritt für Schritt nach innen.',
          check: {
            type: 'gap',
            prompt: 'Welcher Ausdruck liest `"SQL"` aus `u = {"name": "Ada", "skills": ["Python", "SQL"]}`?',
            answer: ['u["skills"][1]'],
            options: ['u["skills"][1]', 'u[1]["skills"]', 'u["skills"][0]', 'u["SQL"]'],
            why: '`u["skills"]` liefert die Liste `["Python", "SQL"]`, und `[1]` wählt daraus das zweite Element `"SQL"`.',
          },
        },
      ],
      figures: [
        {
          caption: 'Mengenoperationen mit Python-Sets als Venn-Diagramm.',
          diagram: {
            type: 'venn',
            title: 'Set-Operationen: Team A & Team B',
            sets: [
              { label: 'Nur Team A (a - b)', items: ['Python', 'FastAPI'] },
              { label: 'Nur Team B (b - a)', items: ['TypeScript', 'CSS'] },
            ],
            shared: ['Git', 'SQL'],
          },
        },
      ],
      example: {
        problem: 'Finde alle Skills, die sowohl Kandidatin A als auch die Stellenanzeige enthalten, alphabetisch sortiert als Liste.',
        steps: [
          'Beide Listen in Sets umwandeln: `set(a)` und `set(b)`',
          'Schnittmenge mit `&` bilden: `set(a) & set(b)`',
          'Mit `sorted(...)` deterministisch sortiert als Liste zurückgeben',
        ],
        code: 'def gemeinsame_skills(a, b):\n    return sorted(set(a) & set(b))',
      },
      program: {
        lang: 'python',
        code: 'a = {"py", "sql", "git"}\nb = {"sql", "docker"}\nbeide = a & b\nnur_a = a - b\nanzahl_gesamt = len(a | b)',
        output: 'beide -> {"sql"}, anzahl_gesamt -> 4',
        trace: [
          { line: 1, vars: { a: '{"py", "sql", "git"}' }, note: 'Set a mit 3 eindeutigen Skills.' },
          { line: 2, vars: { b: '{"sql", "docker"}' }, note: 'Set b mit 2 eindeutigen Skills.' },
          { line: 3, vars: { beide: '{"sql"}' }, note: 'Schnittmenge a & b enthält nur "sql".' },
          { line: 4, vars: { nur_a: '{"py", "git"}' }, note: 'Differenz a - b entfernt "sql".' },
          { line: 5, vars: { anzahl_gesamt: '4' }, note: 'Vereinigung a | b hat 4 eindeutige Skills.' },
        ],
      },
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Gemeinsame Tags sortiert finden',
          task: 'Schreibe `gemeinsame_tags(liste_a, liste_b)`, die alle Elemente zurückgibt, die in beiden Listen vorkommen — ohne Duplikate und alphabetisch sortiert (`sorted(...)`).',
          starter: 'def gemeinsame_tags(liste_a, liste_b):\n    # Nutze set(...) & set(...) und sorted(...)\n    return []\n',
          tests: [
            { call: 'gemeinsame_tags(["py", "sql", "py"], ["sql", "git", "py"])', expected: "['py', 'sql']" },
            { call: 'gemeinsame_tags(["a"], ["b"])', expected: '[]' },
          ],
          hints: ['`return sorted(set(liste_a) & set(liste_b))` löst es in einer Zeile.'],
          solution: 'def gemeinsame_tags(liste_a, liste_b):\n    return sorted(set(liste_a) & set(liste_b))',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Verschachtelte Bestellungen auswerten',
          task: 'Schreibe `gesamt_artikel(bestellungen)`, wobei `bestellungen` eine Liste von Dictionaries wie `[{"kunde": "Ada", "artikel": ["Buch", "Stift"]}]` ist. Gib die Gesamtanzahl aller Artikel über alle Bestellungen zurück.',
          starter: 'def gesamt_artikel(bestellungen):\n    total = 0\n    return total\n',
          tests: [
            { call: 'gesamt_artikel([{"kunde": "Ada", "artikel": ["A", "B"]}, {"kunde": "Ben", "artikel": ["C"]}])', expected: '3' },
            { call: 'gesamt_artikel([])', expected: '0' },
          ],
          hints: ['Addiere für jedes Dictionary `b` einfach `len(b.get("artikel", []))`.'],
          solution: 'def gesamt_artikel(bestellungen):\n    return sum(len(b.get("artikel", [])) for b in bestellungen)',
        },
        {
          type: 'classify',
          prompt: 'Welcher Python-Container passt am besten zu jedem Anwendungsfall?',
          groups: ['Set (set)', 'Tupel (tuple)', 'Liste von Dicts (list[dict])'],
          items: [
            { text: 'Eindeutige Nutzer-IDs ohne Duplikate blitzschnell prüfen', group: 0 },
            { text: 'Feste GPS-Koordinate (Breitengrad, Längengrad)', group: 1 },
            { text: 'Tabelle aus 500 Kunden mit Name, Stadt und Umsatz', group: 2 },
            { text: 'Gemeinsame Schlagwörter zweier Artikel berechnen', group: 0 },
            { text: 'RGB-Farbwert (255, 128, 0), der sich nicht ändern soll', group: 1 },
            { text: 'JSON-Export aller Produkte mit Preis und Lagerbestand', group: 2 },
          ],
          hints: ['Eindeutigkeit/Mengen → Set; unveränderliche Wertpaare → Tupel; tabellarische Datensätze → Liste von Dicts.'],
        },
        {
          type: 'spotError',
          prompt: 'Warum crasht dieses Skript zum Sammeln eindeutiger Städte in Zeile 3 mit einem `AttributeError`?',
          steps: [
            'staedte = {}',
            'for ort in ["Bern", "Basel", "Bern"]:',
            '    staedte.add(ort)',
            'print(len(staedte))',
          ],
          errorIndex: 0,
          fixes: [
            '`{}` erzeugt ein leeres Dictionary, kein Set! Ein leeres Set muss mit `staedte = set()` angelegt werden.',
            'Die Methode heißt `.push(ort)` statt `.add(ort)`.',
            '`"Bern"` darf nicht zweimal in der Eingabeliste stehen.',
          ],
          correctFix: 0,
          hints: ['Welchen Typ hat `type({})` in Python?'],
          explain: 'In Python steht `{}` aus historischen Gründen für ein leeres `dict`. Leere Sets werden immer mit `set()` erzeugt.',
        },
        {
          type: 'calc',
          problem: 'Wie viele Elemente hat die Vereinigung `{1, 2, 3, 4} | {3, 4, 5, 6}` in Python?',
          answer: { type: 'number', value: '6', tolerance: 0 },
          hints: ['Duplikate (`3` und `4`) zählen in einem Set nur einmal.'],
          steps: ['Die Vereinigung ist `{1, 2, 3, 4, 5, 6}` → genau `6` Elemente.'],
        },
      ],
    }),
  };

  const s3Extra: Lesson = {
    id: 'spy-l12',
    title: 'Standardbibliothek (math, random, datetime) & Clean Functions',
    goal: 'Python-Module sauber importieren, mit math, random und datetime arbeiten sowie reine, gut dokumentierte Funktionen schreiben.',
    set: makeSet('spy-l12-set', now, {
      kind: 'java',
      topic: 'Module, Standardbibliothek & saubere Funktionen',
      intro: 'Python folgt dem Motto „Batteries included“: Für Mathe, Zufall und Datum bringt die Standardbibliothek bewährte Werkzeuge direkt mit.',
      style: 'classic',
      format: 'deepdive',
      mission: {
        title: 'Projekt-Fristenrechner & Werkzeugkasten',
        role: 'Python-Entwickler:in',
        setting: 'Für einen Lernplaner sollst du Lieferfristen mit `datetime`, Verpackungsanzahlen mit `math.ceil` und reproduzierbare Zufallsstichproben mit `random` berechnen.',
        goal: 'Import-Stile souverän wählen, Standardmodule kombinieren und reine Funktionen ohne gefährliche Standardwert-Fallen bauen.',
      },
      glossary: [
        { term: 'Modul', def: 'Eine Python-Datei mit wiederverwendbaren Funktionen und Klassen, die per `import` geladen wird.' },
        { term: 'Reine Funktion (Pure Function)', def: 'Liefert für dieselben Eingaben immer dasselbe Ergebnis und verändert keinen äußeren Zustand.' },
        { term: 'Docstring', def: 'Dokumentationstext in dreifachen Anführungszeichen `"""..."""` direkt unter dem Funktionskopf.' },
      ],
      hook: {
        title: 'Erst tippen: Was passiert bei def f(x, liste=[]):?',
        text: 'Eine berüchtigte Python-Falle:\n```python\ndef anh(x, liste=[]):\n    liste.append(x)\n    return liste\nanh(1)\nerg = anh(2)\n```\nWas steht am Ende in `erg`?',
        analogy: 'Wie ein einziger gemeinsamer Einkaufskorb, der am Eingang stehen bleibt: Der zweite Kunde findet noch die Ware vom ersten darin.',
        check: {
          type: 'choice',
          q: 'Welchen Wert hat `erg` nach dem zweiten Aufruf `anh(2)`?',
          options: ['[1, 2]', '[2]', 'Fehler'],
          correct: 0,
          why: 'Standardwerte wie `liste=[]` werden nur **einmal** beim Definieren der Funktion erstellt! Beide Aufrufe teilen sich dieselbe Liste → `[1, 2]`.',
        },
      },
      bites: [
        {
          title: 'Module sauber importieren (import vs. from ... import)',
          text: 'Mit `import math` lädst du das ganze Modul und rufst klar sichtbar `math.sqrt(16)` oder `math.ceil(4.2)` (`5`) auf. Mit `from datetime import date, timedelta` holst du gezielt einzelne Namen direkt in deinen Scope. Vermeide dagegen `from math import *`, weil niemand mehr erkennt, woher ein Funktionsname stammt, und Namenskollisionen drohen.',
          analogy: '`import math` ist wie ein beschrifteter Werkzeugkoffer (`math.ceil`); `import *` kippt alle Werkzeuge lose auf den Tisch.',
          takeaway: 'Bevorzuge `import modul` oder gezieltes `from modul import name` — niemals `import *`.',
          pitfall: 'Nenne deine eigene Datei niemals `random.py` oder `math.py`, sonst überschattet sie das echte Standardmodul!',
          figure: 0,
          check: {
            type: 'choice',
            q: 'Warum raten Profis von `from modul import *` ab?',
            options: [
              'Es überflutet den Namensraum, verschleiert die Herkunft von Namen und kann vorhandene Funktionen überschreiben',
              'Es funktioniert in Python 3 überhaupt nicht mehr',
              'Es verlangsamt jede Addition um den Faktor 100',
            ],
            correct: 0,
            why: 'Explizite Importe machen sofort klar, aus welchem Modul eine Funktion kommt, und verhindern stille Kollisionen.',
          },
        },
        {
          title: 'Standardbibliothek im Alltag: math, random & datetime',
          text: 'Drei Module brauchst du fast wöchentlich: **`math`** für exaktes Auf-/Abrunden (`math.ceil`, `math.floor`), Wurzeln (`math.sqrt`) und `math.pi`; **`random`** für Zufallszahlen (`random.randint(1, 6)`), Auswahl (`random.choice(liste)`) und reproduzierbare Tests mit `random.seed(42)`; **`datetime`** für echtes Kalenderrechnen: `date(2026, 5, 1) + timedelta(days=14)` berücksichtigt Schaltjahre und Monatslängen automatisch!',
          analogy: 'Niemand baut einen eigenen Kalender mit Schaltjahren von Hand, wenn `datetime` alle Sonderregeln schon fehlerfrei kennt.',
          takeaway: '`math` für exakte Mathematik, `random.seed()` für wiederholbare Zufallstests, `datetime` für sicheres Datumsrechnen.',
          check: {
            type: 'tf',
            statement: 'Mit `random.seed(42)` liefert `random.randint(1, 100)` bei jedem Programmlauf dieselbe reproduzierbare Zahlenfolge.',
            answer: true,
            why: 'Richtig! Ein fester Seed startet den Pseudozufallsgenerator immer im gleichen Zustand — perfekt für Tests.',
          },
        },
        {
          title: 'Clean Functions: Docstrings & keine veränderbaren Defaults',
          text: 'Gute Python-Funktionen haben einen sprechenden Namen, eine klare Aufgabe und einen knappen **Docstring** (`"""Berechnet Pakete."""`). Und die goldene Regel für Standardparameter: Verwende **niemals** eine veränderbare Liste oder ein Dictionary als Default (`def f(items=[]):`), sondern setze `items=None` und prüfe im Körper `if items is None: items = []`.',
          contrast: {
            myth: '`def f(log=[]):` erzeugt bei jedem Funktionsaufruf automatisch eine frische leere Liste.',
            reality: 'Python wertet den Standardwert nur **einmal** beim `def` aus — alle Aufrufe teilen sich dasselbe Listenobjekt!',
            why: 'Mit `log=None` und `if log is None: log = []` bekommt jeder Aufruf garantiert seine eigene frische Liste.',
          },
          takeaway: 'Mutable Defaults immer über `param=None` lösen; eine Funktion = eine klare Aufgabe.',
          check: {
            type: 'choice',
            q: 'Wie schreibst du einen optionalen Listen-Parameter für `f` in Python fehlerfrei?',
            options: [
              'def f(x, items=None): if items is None: items = []',
              'def f(x, items=[]): items.append(x)',
              'def f(x, items=list()): items.append(x)',
            ],
            correct: 0,
            why: 'Sowohl `[]` als auch `list()` werden nur einmal beim `def` erzeugt. Erst `items=None` mit `if items is None: items = []` ist sicher.',
          },
        },
      ],
      figures: [
        {
          caption: 'Drei unverzichtbare Standardbibliothek-Module in Python im Vergleich.',
          diagram: {
            type: 'compare',
            title: 'Python Standardbibliothek: Batteries Included',
            columns: [
              { title: 'math', items: ['math.ceil(4.1) -> 5', 'math.floor(4.9) -> 4', 'math.sqrt(25) -> 5.0'] },
              { title: 'random', items: ['random.randint(1, 6)', 'random.choice(liste)', 'random.seed(42)'] },
              { title: 'datetime', items: ['date(2026, 5, 1)', 'timedelta(days=7)', 'd.isoformat()'] },
            ],
          },
        },
      ],
      example: {
        problem: 'Berechne mit `math.ceil`, wie viele Kartons (Kapazität `k`) für `anzahl` Bücher nötig sind.',
        steps: [
          '`import math` laden',
          'Randfall `anzahl <= 0` abfangen (`return 0`)',
          '`return math.ceil(anzahl / kapazitaet)` aufrunden',
        ],
        code: 'import math\n\ndef kartons_noetig(anzahl, kapazitaet=6):\n    """Gibt die benötigte Anzahl Kartons zurück."""\n    if anzahl <= 0:\n        return 0\n    return math.ceil(anzahl / kapazitaet)',
      },
      program: {
        lang: 'python',
        code: 'import math\nfrom datetime import date, timedelta\nstart = date(2026, 3, 28)\nfrist = start + timedelta(days=5)\nkartons = math.ceil(13 / 6)',
        output: 'frist -> 2026-04-02, kartons -> 3',
        trace: [
          { line: 1, vars: { math: 'Modul geladen' }, note: 'Mathe-Modul aus der Standardbibliothek geladen.' },
          { line: 2, vars: { date: 'Klasse', timedelta: 'Klasse' }, note: 'Gezielter Import aus datetime.' },
          { line: 3, vars: { start: '2026-03-28' }, note: 'Startdatum kurz vor Monatsende.' },
          { line: 4, vars: { frist: '2026-04-02' }, note: 'timedelta(days=5) springt sauber über den 31. März in den April.' },
          { line: 5, vars: { kartons: '3' }, note: '13 / 6 = 2.166... → math.ceil rundet auf 3 Kartons auf.' },
        ],
      },
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Fristdatum berechnen (datetime)',
          task: 'Importiere `date` und `timedelta` aus `datetime`. Schreibe `frist_iso(jahr, monat, tag, tage)`, die das Datum plus `tage` Tage als ISO-String (`YYYY-MM-DD` via `.isoformat()`) zurückgibt.',
          starter: 'from datetime import date, timedelta\n\ndef frist_iso(jahr, monat, tag, tage):\n    # Datum anlegen, timedelta addieren, .isoformat() zurückgeben\n    return ""\n',
          tests: [
            { call: 'frist_iso(2026, 3, 28, 5)', expected: "'2026-04-02'" },
            { call: 'frist_iso(2024, 2, 28, 1)', expected: "'2024-02-29'" },
          ],
          hints: ['Erzeuge `ziel = date(jahr, monat, tag) + timedelta(days=tage)` und gib `ziel.isoformat()` zurück.'],
          solution: 'from datetime import date, timedelta\n\ndef frist_iso(jahr, monat, tag, tage):\n    ziel = date(jahr, monat, tag) + timedelta(days=tage)\n    return ziel.isoformat()',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Sichere Liste ohne Mutable-Default-Bug',
          task: 'Schreibe `erweitere(wert, liste=None)`: Ist `liste` gleich `None`, starte mit einer neuen leeren Liste; gib eine Liste mit `wert` am Ende zurück, ohne dass spätere Aufrufe alte Werte mitschleppen.',
          starter: 'def erweitere(wert, liste=None):\n    # Sicher initialisieren!\n    return []\n',
          tests: [
            { call: '(erweitere(1), erweitere(2))', expected: '([1], [2])' },
            { call: 'erweitere(9, [4, 5])', expected: '[4, 5, 9]' },
          ],
          hints: ['Prüfe `if liste is None: liste = []`, dann `liste.append(wert)` und `return liste`.'],
          solution: 'def erweitere(wert, liste=None):\n    if liste is None:\n        liste = []\n    liste.append(wert)\n    return liste',
        },
        {
          type: 'spotError',
          prompt: 'Warum enthält der zweite Aufruf `speichere("B")` unerwartet auch noch `"A"`?',
          steps: [
            'def speichere(eintrag, log=[]):',
            '    log.append(eintrag)',
            '    return log',
            'speichere("A")',
            'erg = speichere("B")',
          ],
          errorIndex: 0,
          fixes: [
            '`log=[]` wird nur einmal beim Definieren angelegt — nutze `log=None` und im Körper `if log is None: log = []`.',
            '`log.append()` funktioniert nicht mit Strings.',
            'In Python darf eine Funktion nicht zweimal nacheinander aufgerufen werden.',
          ],
          correctFix: 0,
          hints: ['Wann genau wertet Python Standardparameter im Funktionskopf aus?'],
          explain: 'Veränderbare Standardwerte (`[]`, `{}`) bleiben über alle Aufrufe hinweg dasselbe Objekt. Mit `None` als Default ist der Bug weg.',
        },
        {
          type: 'classify',
          prompt: 'Ordne jede Funktion dem richtigen Modul der Python-Standardbibliothek zu.',
          groups: ['math', 'random', 'datetime'],
          items: [
            { text: 'ceil(4.1)', group: 0 },
            { text: 'sqrt(81)', group: 0 },
            { text: 'choice(["a", "b"])', group: 1 },
            { text: 'seed(42)', group: 1 },
            { text: 'timedelta(days=10)', group: 2 },
            { text: 'date(2026, 6, 15)', group: 2 },
          ],
          hints: ['Runden/Wurzel → `math`; Zufall → `random`; Kalender/Zeitspannen → `datetime`.'],
        },
        {
          type: 'calc',
          problem: 'Welchen Ganzzahlwert liefert `math.ceil(25 / 6)` in Python?',
          answer: { type: 'number', value: '5', tolerance: 0 },
          hints: ['`25 / 6` ist `4.166...` — `math.ceil` rundet immer auf die nächste ganze Zahl auf.'],
          steps: ['`25 / 6 = 4.166...` → aufgerundet mit `math.ceil` ergibt `5`.'],
        },
      ],
    }),
  };

  return { s1Extra, s2Extra, s3Extra };
}

/* ============================================================================
   STAGE 4: OBJEKTORIENTIERUNG, DATEIEN, JSON & REGEX (spy-st4)
   ============================================================================ */

function buildStage4(now: number): Stage {
  return {
    id: 'spy-st4',
    name: 'Stufe 4: Objektorientierung, Dateien, JSON & Regex',
    goal: 'Eigene Datenmodelle mit Klassen, Vererbung und @dataclass entwerfen, Dateien/CSV/JSON mit with open(...) sicher verarbeiten und Texte mit Regulären Ausdrücken (re) durchsuchen.',
    sheet: `# Python Stufe 4 – Spickzettel

- **Klasse & Konstruktor:** \`class Konto:\` · \`def __init__(self, inhaber, stand=0): self.inhaber = inhaber\` — \`self\` verweist immer auf das aktuelle Objekt
- **Vererbung:** \`class Sparkonto(Konto):\` übernimmt Methoden; \`super().__init__(...)\` ruft den Eltern-Konstruktor auf
- **\`@dataclass\` & Dunder-Methoden:** \`from dataclasses import dataclass\` erzeugt \`__init__\`, \`__repr__\` und \`__eq__\` automatisch · \`__len__\` für \`len(obj)\` · \`@property\` für berechnete/geschützte Attribute
- **Dateien sicher öffnen:** \`with open("daten.txt", "r", encoding="utf-8") as f:\` schließt die Datei auch bei Fehlern garantiert
- **CSV & JSON:** \`csv.DictReader(f)\` liest Tabellenzeilen als Dictionaries · \`json.loads(text)\` / \`json.dumps(obj)\` wandeln zwischen JSON-String und Python-Daten
- **Reguläre Ausdrücke (\`re\`):** Immer Raw-Strings \`r"\\d+"\`: \`re.search()\` (erster Treffer), \`re.findall()\` (alle Treffer), \`re.sub()\` (ersetzen) · \`\\d\` Ziffer, \`\\w\` Wortzeichen, \`+\` 1+, \`*\` 0+, \`?\` optional / non-greedy`,
    lessons: [
      /* ---------- Lektion 13: Klassen, __init__, Methoden & self ---------- */
      {
        id: 'spy-l13',
        title: 'Klassen, __init__, Methoden & self in Python',
        goal: 'Daten und zugehöriges Verhalten in eigenen Klassen bündeln, Instanzen mit __init__ sauber anlegen und self sicher verwenden.',
        set: makeSet('spy-l13-set', now, {
          kind: 'java',
          topic: 'Objektorientierung (OOP): Klassen, __init__ & self',
          intro: 'Wenn Dictionaries unübersichtlich werden und Daten feste Regeln brauchen, bündeln Klassen Zustand (Attribute) und Verhalten (Methoden) an einem Ort.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Sauberes Bankkonto-Modell bauen',
            role: 'Backend-Entwickler:in',
            setting: 'Ein Buchungssystem hat bisher lose Dictionaries herumgereicht — ständig wurden negative Einzahlungen übersehen. Jetzt baust du eine echte `Konto`-Klasse mit geschützter Geschäftslogik.',
            goal: 'Klassen definieren, Instanzattribute in `__init__` setzen und Methoden mit `self` sauber implementieren.',
          },
          glossary: [
            { term: 'Klasse (class)', def: 'Der Bauplan für Objekte — beschreibt, welche Daten (Attribute) und Aktionen (Methoden) jedes Exemplar hat.' },
            { term: 'Instanz (Objekt)', def: 'Ein konkretes Exemplar aus einer Klasse, z. B. `k1 = Konto("Ada", 100)`.' },
            { term: 'self', def: 'Erster Parameter jeder Instanzmethode; zeigt genau auf das Objekt, auf dem die Methode aufgerufen wird.' },
          ],
          hook: {
            title: 'Erst tippen: Ändert k1.einzahlen(50) auch k2?',
            text: 'Du erzeugst zwei Konten aus derselben Klasse `Konto`:\n```python\nk1 = Konto("Ada", 100)\nk2 = Konto("Ben", 100)\nk1.einzahlen(50)\n```\nWie hoch ist danach `k2.stand`?',
            analogy: 'Zwei Häuser nach demselben Bauplan: Wenn du im ersten Haus die Wand blau streichst, bleibt die Wand im Nachbarhaus weiß.',
            check: {
              type: 'choice',
              q: 'Welchen Kontostand hat `k2` nach `k1.einzahlen(50)`?',
              options: ['100', '150', '50'],
              correct: 0,
              why: 'Jede Instanz besitzt ihren eigenen Zustand über `self.stand`. `k1.einzahlen(50)` ändert nur `k1`, nicht `k2`.',
            },
          },
          bites: [
            {
              title: 'Klasse als Bauplan, Objekt als konkretes Exemplar',
              text: 'Mit `class Buch:` (Klassennamen in **CapWords/PascalCase**) legst du einen Bauplan fest. Die spezielle Methode `__init__(self, titel, seiten)` läuft automatisch beim Erzeugen (`b = Buch("Dune", 680)`) und speichert die Startwerte als **Instanzattribute** auf `self`: `self.titel = titel`. Jedes erzeugte Objekt hat so seinen eigenen Speicherbereich.',
              analogy: 'Die Klasse ist die Keks-Ausstechform, die Instanzen sind die einzelnen Kekse — jeder mit eigener Glasur (`self.titel`).',
              takeaway: '`__init__` initialisiert jedes neue Objekt; `self.attribut = wert` speichert Daten pro Instanz.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wann wird die Methode `__init__` in einer Python-Klasse automatisch ausgeführt?',
                options: [
                  'Jedes Mal, wenn eine neue Instanz wie `Buch("Dune", 680)` erzeugt wird',
                  'Nur wenn man sie manuell mit `b.__init__()` aufruft',
                  'Erst wenn das Objekt gelöscht wird',
                ],
                correct: 0,
                why: 'Python ruft `__init__` automatisch beim Instanziieren auf, um das neue Objekt mit Startdaten auszustatten.',
              },
            },
            {
              title: 'Methoden & die Rolle von self',
              text: 'Funktionen innerhalb einer Klasse heißen **Methoden**. Ihr erster Parameter ist per Konvention immer `self` — Python übergibt ihn beim Aufruf `k1.einzahlen(50)` **automatisch** im Hintergrund (wie `Konto.einzahlen(k1, 50)`). Innerhalb der Methode liest und änderst du die Daten genau dieses Objekts über `self.stand += betrag`.',
              pitfall: 'Vergisst du `self` im Methodenkopf (`def einzahlen(betrag):`), wirft Python einen `TypeError: takes 1 positional argument but 2 were given`!',
              takeaway: 'In der Definition steht `self` immer an Position 1; beim Aufruf `obj.methode(arg)` lässt du `self` weg.',
              check: {
                type: 'tf',
                statement: 'Beim Aufruf `k1.einzahlen(50)` musst du `self` nicht selbst in die Klammern schreiben, weil Python `k1` automatisch als `self` übergibt.',
                answer: true,
                why: 'Genau! In `def einzahlen(self, betrag):` steht `self`, beim Aufruf `k1.einzahlen(50)` übergibt Python `k1` automatisch.',
              },
            },
            {
              title: 'Instanzattribute vs. Klassenattribute (und Daten-Schutz)',
              text: 'Attribute, die du in `__init__` an `self.x` bindest (z. B. `self.items = []`), gehören **einer** Instanz. Definierst du dagegen eine Variable direkt im Klassenrumpf (`waehrung = "EUR"`), ist sie ein **Klassenattribut**, das sich alle Instanzen teilen — super für Konstanten, aber gefährlich für Listen (`log = []` im Klassenrumpf würde von *allen* Objekten geteilt!). Prüfe Regeln wie `if betrag <= 0: raise ValueError(...)` direkt in Methoden, damit kein Objekt in einen ungültigen Zustand gerät.',
              contrast: {
                myth: 'Eine Liste `items = []` direkt unter `class Warenkorb:` gibt jedem Warenkorb seine eigene leere Liste.',
                reality: 'Alle Warenkörbe teilen sich dasselbe Listenobjekt auf der Klasse — legt Kunde A etwas hinein, sieht Kunde B es auch!',
                why: 'Veränderbare Daten pro Objekt gehören immer als `self.items = []` in `__init__`.',
              },
              takeaway: 'Klassenattribute nur für gemeinsame Konstanten; veränderbare Daten pro Objekt immer in `__init__` an `self` binden.',
              check: {
                type: 'choice',
                q: 'Wo muss `self.items = []` definiert werden, damit jeder `Warenkorb` seine eigene Liste besitzt?',
                options: ['Innerhalb von `__init__(self)`', 'Direkt unter `class Warenkorb:` als Klassenattribut', 'Außerhalb der Klasse als globale Variable'],
                correct: 0,
                why: 'Nur in `__init__` wird für jede neue Instanz eine eigene frische Liste `self.items = []` erzeugt.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau einer Python-Klasse: Attribute, Methoden und konkrete Objekte.',
              diagram: oopAnatomyDiagram,
            },
          ],
          example: {
            problem: 'Entwirf eine `Zaehler`-Klasse mit Startwert `0`, Methode `erhoehen(schritt=1)` und `wert()`.',
            steps: [
              'Klasse `Zaehler` mit `__init__(self, start=0)` definieren und `self.stand = start` setzen',
              'Methode `erhoehen(self, schritt=1)` addiert `schritt` auf `self.stand`',
              'Methode `zuruecksetzen(self)` setzt `self.stand = 0`',
            ],
            code: 'class Zaehler:\n    def __init__(self, start=0):\n        self.stand = start\n\n    def erhoehen(self, schritt=1):\n        self.stand += schritt\n        return self.stand',
          },
          program: {
            lang: 'python',
            code: 'class Konto:\n    def __init__(self, stand=0):\n        self.stand = stand\n    def einzahlen(self, betrag):\n        if betrag > 0:\n            self.stand += betrag\nk = Konto(100)\nk.einzahlen(40)\nerg = k.stand',
            output: 'erg -> 140',
            trace: [
              { line: 7, vars: { k: 'Konto(stand=100)' }, note: '__init__ läuft automatisch mit stand=100.' },
              { line: 8, vars: { betrag: '40', 'k.stand': '100' }, note: 'Aufruf k.einzahlen(40): self zeigt auf k.' },
              { line: 5, vars: { betrag: '40' }, note: '40 > 0 ist True.' },
              { line: 6, vars: { 'k.stand': '140' }, note: 'self.stand wird von 100 auf 140 erhöht.' },
              { line: 9, vars: { erg: '140' }, note: 'erg liest den neuen Kontostand 140.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Konto-Klasse mit Ein- und Auszahlung',
              task: 'Schreibe eine Klasse `Konto` mit `__init__(self, stand=0)`, `einzahlen(self, betrag)` (addiert, wenn `betrag > 0`) und `abheben(self, betrag)` (zieht nur ab, wenn `0 < betrag <= self.stand`, und gibt `True` zurück, sonst `False`).',
              starter: 'class Konto:\n    def __init__(self, stand=0):\n        self.stand = stand\n\n    def einzahlen(self, betrag):\n        pass\n\n    def abheben(self, betrag):\n        return False\n',
              tests: [
                { call: '(lambda k: (k.einzahlen(50), k.abheben(30), k.stand))(Konto(100))', expected: '(None, True, 120)' },
                { call: '(lambda k: (k.abheben(200), k.stand))(Konto(50))', expected: '(False, 50)' },
              ],
              hints: ['Prüfe in `einzahlen`: `if betrag > 0: self.stand += betrag`. In `abheben`: `if 0 < betrag <= self.stand: self.stand -= betrag; return True`.'],
              solution: 'class Konto:\n    def __init__(self, stand=0):\n        self.stand = stand\n\n    def einzahlen(self, betrag):\n        if betrag > 0:\n            self.stand += betrag\n\n    def abheben(self, betrag):\n        if 0 < betrag <= self.stand:\n            self.stand -= betrag\n            return True\n        return False',
            },
            {
              type: 'trace',
              lang: 'python',
              prompt: 'Verfolge die Objekt-Zustände zweier `Punkt`-Instanzen Schritt für Schritt!',
              code: 'class Punkt:\n    def __init__(self, x):\n        self.x = x\n    def schiebe(self, dx):\n        self.x += dx\na = Punkt(10)\nb = Punkt(10)\na.schiebe(5)\nerg = a.x + b.x',
              steps: [
                { line: 6, vars: { 'a.x': 10 }, note: 'Instanz a startet mit x = 10.' },
                { line: 7, vars: { 'a.x': 10, 'b.x': 10 }, note: 'Instanz b ist ein eigenes Objekt mit x = 10.' },
                { line: 8, vars: { 'a.x': 15, 'b.x': 10 }, note: 'Nur a.x erhöht sich auf 15; b.x bleibt 10.' },
                { line: 9, vars: { 'a.x': 15, 'b.x': 10, erg: 25 }, note: '15 + 10 = 25.' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'b.x', expected: '10', options: ['10', '15', '5'] },
                { stepIndex: 3, ask: 'varValue', varName: 'erg', expected: '25', options: ['20', '25', '30'] },
              ],
              hints: ['`a` und `b` sind getrennte Objekte mit jeweils eigenem `self.x`.'],
              explain: '`a.schiebe(5)` ändert nur `a.x` auf `15`; `b.x` bleibt `10` → `15 + 10 = 25`.',
            },
            {
              type: 'spotError',
              prompt: 'Warum landet der Artikel von Kunde 1 plötzlich auch im Warenkorb von Kunde 2?',
              steps: [
                'class Warenkorb:',
                '    artikel = []',
                '    def hinzu(self, name):',
                '        self.artikel.append(name)',
                'w1, w2 = Warenkorb(), Warenkorb()',
                'w1.hinzu("Buch")',
              ],
              errorIndex: 1,
              fixes: [
                '`artikel = []` ist ein geteiltes Klassenattribut — es gehört als `self.artikel = []` in `def __init__(self):`.',
                'Man darf nicht zwei Objekte `w1, w2` in einer Zeile anlegen.',
                '`self.artikel.append` muss `Warenkorb.append` heißen.',
              ],
              correctFix: 0,
              hints: ['Teilen sich `w1` und `w2` dasselbe Listenobjekt?'],
              explain: 'Listen direkt im Klassenrumpf werden von allen Instanzen geteilt. In `__init__` bekommt jeder `Warenkorb` seine eigene Liste.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Konstruktor und den Methodenaufruf dieser Python-Klasse.',
              text: 'class Hund:\n    def {{1}}(self, name):\n        {{2}}.name = name',
              gaps: [['__init__'], ['self']],
              distractors: ['constructor', 'this'],
              hints: ['Python nutzt `__init__` als Initialisierer und `self` (nicht `this`).'],
            },
            {
              type: 'classify',
              prompt: 'Ordne die Begriffe der Objektorientierung richtig zu.',
              groups: ['Bauplan (Klasse)', 'Zustand (Attribut)', 'Verhalten (Methode)'],
              items: [
                { text: 'class Produkt:', group: 0 },
                { text: 'self.preis = 19.90', group: 1 },
                { text: 'def rabatt_anwenden(self, p):', group: 2 },
                { text: 'class Kunde:', group: 0 },
                { text: 'self.email = "ada@ex.ch"', group: 1 },
                { text: 'def ist_volljaehrig(self):', group: 2 },
              ],
              hints: ['`class` = Bauplan, `self.<name>` = Zustand/Attribut, `def ...(self)` = Verhalten/Methode.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 14: Vererbung, @dataclass, Dunder-Methoden & Properties ---------- */
      {
        id: 'spy-l14',
        title: 'Vererbung, @dataclass, Dunder-Methoden & Properties',
        goal: 'Wiederholten Code mit Vererbung und @dataclass vermeiden, Objekte mit __repr__/__eq__/__len__ pythonisch machen und Attribute mit @property schützen.',
        set: makeSet('spy-l14-set', now, {
          kind: 'java',
          topic: 'Modernes OOP in Python: @dataclass, Dunder & @property',
          intro: 'Modernes Python schreibt selten 50 Zeilen Boilerplate: Mit `@dataclass`, Dunder-Methoden und `@property` bleiben Klassen kompakt, lesbar und sicher.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Elegantes Produkt- & Warenkorb-Datenmodell',
            role: 'Python-Architekt:in',
            setting: 'Dein Shop braucht saubere Produkt-Datensätze mit automatischer Gleichheitsprüfung, eine Spezialklasse für digitale Produkte und einen Preis-Schutz gegen negative Zahlen.',
            goal: '`@dataclass`, Vererbung mit `super()`, Dunder-Methoden (`__repr__`, `__eq__`, `__len__`) und `@property` souverän anwenden.',
          },
          glossary: [
            { term: '@dataclass', def: 'Dekorator aus `dataclasses`, der `__init__`, `__repr__` und `__eq__` automatisch aus typisierten Feldern erzeugt.' },
            { term: 'Dunder-Methode', def: '„Double Underscore“-Methode wie `__repr__`, `__eq__` oder `__len__`, die Pythons eingebaute Operationen (`print`, `==`, `len()`) anbindet.' },
            { term: '@property', def: 'Lässt eine Methode wie ein normales Attribut lesen (`obj.flaeche`) und erlaubt per `@x.setter` eine Prüfung beim Schreiben.' },
          ],
          hook: {
            title: 'Erst tippen: Ist Buch("Dune") == Buch("Dune") automatisch True?',
            text: 'Bei einer ganz normalen Python-Klasse ohne `__eq__` (und ohne `@dataclass`):\n```python\nclass Buch:\n    def __init__(self, titel): self.titel = titel\nerg = Buch("Dune") == Buch("Dune")\n```\nWas ergibt `erg`?',
            analogy: 'Zwei identisch bedruckte Bücher im Regal haben zwar denselben Titel, sind aber zwei verschiedene physische Gegenstände.',
            check: {
              type: 'choice',
              q: 'Was liefert `Buch("Dune") == Buch("Dune")` bei einer Standard-Klasse ohne `__eq__`?',
              options: ['False', 'True', 'TypeError'],
              correct: 0,
              why: 'Ohne eigenes `__eq__` vergleicht Python nur die Objekt-Identität (Speicheradresse)! Erst `__eq__` oder `@dataclass` vergleicht die Inhalte.',
            },
          },
          bites: [
            {
              title: 'Vererbung & super(): Gemeinsames nicht doppelt schreiben',
              text: 'Wenn ein `EBook` alles kann, was ein `Buch` kann, plus eine `dateigroesse_mb`, erbt es über `class EBook(Buch):`. Im Konstruktor ruft es `super().__init__(titel, preis)` auf, um die Basis-Initialisierung wiederzuverwenden. Methoden der Elternklasse lassen sich in der Unterklasse bei Bedarf überschreiben (*Overriding*). Faustregel: Vererbung nur bei echter **„ist-ein“**-Beziehung (EBook *ist ein* Buch), sonst lieber **Komposition** (Auto *hat einen* Motor).',
              analogy: 'Vererbung ist wie eine Spezial-Vorlage, die das Basisformular übernimmt und nur zwei Extrafelder anfügt.',
              takeaway: '`class Kind(Eltern):` + `super().__init__(...)` vermeidet Code-Duplikate bei echten „ist-ein“-Beziehungen.',
              check: {
                type: 'choice',
                q: 'Wofür sorgt `super().__init__(titel)` in einer Unterklasse?',
                options: [
                  'Es ruft den Konstruktor der Elternklasse auf, damit deren Attribute sauber gesetzt werden',
                  'Es löscht alle Methoden der Elternklasse',
                  'Es macht die Klasse unveränderlich',
                ],
                correct: 0,
                why: '`super()` delegiert an die Basisklasse, sodass deren Initialisierungslogik nicht kopiert werden muss.',
              },
            },
            {
              title: '@dataclass & Dunder-Methoden (__repr__, __eq__, __len__)',
              text: 'Für reine Datenobjekte spart `@dataclass` (aus `from dataclasses import dataclass`) jede Menge Schreibarbeit: Du notierst nur die Felder mit Typen (`titel: str`, `preis: float`), und Python generiert **`__init__`**, **`__repr__`** (lesbare Anzeige) und **`__eq__`** (Inhaltsvergleich mit `==`) automatisch! Weitere Dunder-Methoden docken deine Klasse direkt an Pythons Syntax an: Definiert `Warenkorb` die Methode `__len__(self)`, funktioniert sofort `len(korb)`.',
              analogy: 'Dunder-Methoden sind genormte Steckdosen: Steckst du `__len__` ein, weiß Pythons `len()` sofort, was zu tun ist.',
              takeaway: '`@dataclass` liefert `__init__`, `__repr__` & `__eq__` gratis; `__len__` aktiviert `len(obj)`.',
              figure: 0,
              check: {
                type: 'tf',
                statement: 'Eine mit `@dataclass` dekorierte Klasse erzeugt automatisch sinnvolle `__init__`-, `__repr__`- und `__eq__`-Methoden.',
                answer: true,
                why: 'Genau! Deshalb sind Dataclasses im modernen Python der Standard für saubere Datenmodelle.',
              },
            },
            {
              title: '@property: Berechnete & geschützte Attribute',
              text: 'Mit `@property` machst du aus einer Methode ein Attribut zum Lesen — du schreibst `rechteck.flaeche` statt `rechteck.flaeche()`, sodass es immer aktuell berechnet wird. Zusammen mit `@preis.setter` kannst du Zuweisungen wie `p.preis = -5` abfangen und per `ValueError` blockieren, während der Aufrufer ganz bequem `p.preis = 12` schreibt.',
              pitfall: 'Speichere den internen Wert im Setter unter `self._preis` (mit Unterstrich), niemals unter `self.preis = wert` — sonst ruft der Setter sich selbst endlos auf (`RecursionError`)!',
              takeaway: '`@property` erlaubt sauberen Attribut-Zugriff mit Validierung und berechneten Werten ohne Bruch der API.',
              check: {
                type: 'choice',
                q: 'Warum speichert ein `@preis.setter` den Wert intern in `self._preis` statt in `self.preis`?',
                options: [
                  'Weil `self.preis = wert` im Setter erneut den Setter aufrufen würde (Endlos-Rekursion)',
                  'Weil Python Attribute ohne Unterstrich verbietet',
                  'Weil `_preis` automatisch in eine Ganzzahl umgewandelt wird',
                ],
                correct: 0,
                why: 'Eine Zuweisung an `self.preis` innerhalb des Setters für `preis` löst sofort denselben Setter wieder aus → `RecursionError`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Python-Dunder-Methoden und welche eingebaute Syntax sie freischalten.',
              diagram: {
                type: 'table',
                title: 'Dunder-Methoden („Data Model“)',
                headers: ['Dunder-Methode', 'Python-Aufruf', 'Zweck'],
                rows: [
                  ['__init__(self, ...)', 'Klasse(...)', 'Objekt initialisieren'],
                  ['__repr__(self)', 'repr(obj)', 'Eindeutige Entwickler-Darstellung'],
                  ['__eq__(self, other)', 'a == b', 'Inhaltlicher Gleichheitsvergleich'],
                  ['__len__(self)', 'len(obj)', 'Anzahl Elemente liefern'],
                ],
              },
            },
          ],
          example: {
            problem: 'Definiere eine `@dataclass` `Artikel(name: str, preis: float)` mit einer `@property` `brutto` (+ 10 % Steuer).',
            steps: [
              '`from dataclasses import dataclass` importieren',
              'Felder `name: str` und `preis: float` deklarieren',
              'Berechnete Eigenschaft `@property def brutto(self): return round(self.preis * 1.1, 2)` ergänzen',
            ],
            code: 'from dataclasses import dataclass\n\n@dataclass\nclass Artikel:\n    name: str\n    preis: float\n\n    @property\n    def brutto(self):\n        return round(self.preis * 1.1, 2)',
          },
          program: {
            lang: 'python',
            code: 'from dataclasses import dataclass\n@dataclass\nclass Punkt:\n    x: int\n    y: int\np1 = Punkt(2, 3)\np2 = Punkt(2, 3)\ngleich = (p1 == p2)',
            output: 'gleich -> True',
            trace: [
              { line: 2, vars: { Punkt: '@dataclass generiert __init__, __repr__, __eq__' }, note: 'Dataclass erzeugt die Standardmethoden automatisch.' },
              { line: 6, vars: { p1: 'Punkt(x=2, y=3)' }, note: 'Erste Instanz angelegt.' },
              { line: 7, vars: { p2: 'Punkt(x=2, y=3)' }, note: 'Zweite Instanz mit denselben Werten.' },
              { line: 8, vars: { gleich: 'True' }, note: 'Dank generiertem __eq__ vergleicht == die Feldwerte → True!' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Dataclass Produkt mit @property',
              task: 'Erstelle mit `@dataclass` eine Klasse `Produkt` mit den Feldern `name: str`, `preis: float` und `menge: int = 1` sowie einer `@property` `gesamt`, die `preis * menge` zurückgibt.',
              starter: 'from dataclasses import dataclass\n\n@dataclass\nclass Produkt:\n    name: str\n    preis: float\n    menge: int = 1\n\n    # Ergänze @property def gesamt(self)\n',
              tests: [
                { call: 'Produkt("Tee", 4.5, 2).gesamt', expected: '9.0' },
                { call: 'Produkt("Tee", 4.5) == Produkt("Tee", 4.5, 1)', expected: 'True' },
              ],
              hints: ['Schreibe `@property`, darunter `def gesamt(self): return self.preis * self.menge`.'],
              solution: 'from dataclasses import dataclass\n\n@dataclass\nclass Produkt:\n    name: str\n    preis: float\n    menge: int = 1\n\n    @property\n    def gesamt(self):\n        return self.preis * self.menge',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Playlist mit __len__ und Vererbung',
              task: 'Schreibe eine Klasse `Playlist` mit `__init__(self, songs)` (speichert `self.songs = list(songs)`) und `__len__(self)`, die die Anzahl Songs liefert, damit `len(pl)` funktioniert.',
              starter: 'class Playlist:\n    def __init__(self, songs):\n        self.songs = list(songs)\n\n    # Ergänze __len__\n',
              tests: [
                { call: 'len(Playlist(["A", "B", "C"]))', expected: '3' },
                { call: 'len(Playlist([]))', expected: '0' },
              ],
              hints: ['Implementiere `def __len__(self): return len(self.songs)`.'],
              solution: 'class Playlist:\n    def __init__(self, songs):\n        self.songs = list(songs)\n\n    def __len__(self):\n        return len(self.songs)',
            },
            {
              type: 'spotError',
              prompt: 'Warum stürzt dieser Code beim Erstellen von `Temperatur(20)` mit einem `RecursionError` ab?',
              steps: [
                'class Temperatur:',
                '    def __init__(self, c): self.celsius = c',
                '    @property',
                '    def celsius(self): return self._celsius',
                '    @celsius.setter',
                '    def celsius(self, v): self.celsius = v',
              ],
              errorIndex: 5,
              fixes: [
                'Im Setter ruft `self.celsius = v` endlos wieder den Setter auf — es muss `self._celsius = v` heißen!',
                '`@property` darf nicht zusammen mit `__init__` verwendet werden.',
                'Der Parameter im Setter muss zwingend `value` heißen.',
              ],
              correctFix: 0,
              hints: ['Vergleiche den Attributnamen im Getter (`_celsius`) mit dem im Setter (`celsius`).'],
              explain: 'Der Setter muss das interne Feld `self._celsius` schreiben; `self.celsius = v` erzeugt eine Endlosschleife.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Python-Syntax der passenden Dunder-Methode oder dem passenden Dekorator zu.',
              groups: ['__len__ / __eq__ / __repr__', '@dataclass', '@property'],
              items: [
                { text: 'Ermöglicht len(mein_objekt)', group: 0 },
                { text: 'Generiert __init__ und __eq__ automatisch aus Feldtypen', group: 1 },
                { text: 'Berechnet kreis.flaeche ohne Klammern beim Zugriff', group: 2 },
                { text: 'Steuert das Ergebnis von obj1 == obj2', group: 0 },
                { text: 'Spart Boilerplate bei reinen Datensatz-Klassen', group: 1 },
                { text: 'Validiert Zuweisungen über einen .setter', group: 2 },
              ],
              hints: ['Dunder-Methoden binden Operatoren/Built-ins an; `@dataclass` generiert Datenklassen; `@property` kapselt Attribute.'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Vererbung und den Eltern-Konstruktoraufruf.',
              text: 'class EBook({{1}}):\n    def __init__(self, titel, mb):\n        {{2}}().__init__(titel)\n        self.mb = mb',
              gaps: [['Buch'], ['super']],
              distractors: ['parent', 'self'],
              hints: ['Die Basisklasse steht in Klammern hinter dem Klassennamen; ihr Konstruktor wird über `super()` aufgerufen.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 15: Dateien, with open(...), CSV & JSON ---------- */
      {
        id: 'spy-l15',
        title: 'Dateien, with open(...), CSV & JSON sicher lesen & schreiben',
        goal: 'Textdateien mit Context-Managern sicher öffnen sowie CSV-Tabellen und JSON-Daten sauber parsen und serialisieren.',
        set: makeSet('spy-l15-set', now, {
          kind: 'java',
          topic: 'Datei-I/O, CSV & JSON in Python',
          intro: 'Programme speichern Einstellungen als JSON, importieren Tabellen als CSV und schreiben Protokolle in Dateien — mit `with open(...)` bleibt dabei nie eine Datei offen hängen.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'CSV-zu-JSON-Datenbrücke bauen',
            role: 'Automation-Engineer',
            setting: 'Die Buchhaltung liefert Umsätze als CSV-Text, dein Dashboard erwartet aber saubere JSON-Datensätze mit geprüften Zahlenwerten.',
            goal: 'Context-Manager (`with`), `csv.DictReader`, `json.loads` und `json.dumps` sicher beherrschen.',
          },
          glossary: [
            { term: 'Context-Manager (with)', def: 'Struktur `with open(...) as f:`, die Ressourcen beim Verlassen des Blocks auch im Fehlerfall automatisch schließt.' },
            { term: 'JSON', def: 'Leichtgewichtiges Textformat für verschachtelte Objekte & Listen (`json.loads` liest, `json.dumps` schreibt).' },
            { term: 'csv.DictReader', def: 'Liest jede CSV-Zeile direkt als Dictionary mit den Spaltenköpfen der ersten Zeile als Schlüssel.' },
          ],
          hook: {
            title: 'Erst tippen: Welchen Typ hat zeile["preis"] aus csv.DictReader?',
            text: 'In einer CSV-Datei steht:\n```text\nname,preis\nTee,4.50\n```\nDu liest die Zeile mit `csv.DictReader` ein. Welchen Python-Typ hat `zeile["preis"]`?',
            analogy: 'CSV ist reiner Klartext ohne Datentyp-Etiketten — alles darin kommt erstmal als Text an.',
            check: {
              type: 'choice',
              q: 'Welchen Datentyp liefert `csv.DictReader` für `zeile["preis"]`?',
              options: ['str ("4.50")', 'float (4.5)', 'int (4)'],
              correct: 0,
              why: 'CSV speichert keine Typen! Alle Zellen sind zunächst `str` und müssen vor dem Rechnen mit `float(...)` oder `int(...)` umgewandelt werden.',
            },
          },
          bites: [
            {
              title: 'Dateien sicher öffnen mit with open(..., encoding="utf-8")',
              text: 'Öffne Dateien immer mit einem **Context-Manager**: `with open("notizen.txt", "r", encoding="utf-8") as f:`. Die Modi sind `"r"` (lesen), `"w"` (neu schreiben — **überschreibt** alten Inhalt!) und `"a"` (hinten anhängen). Sobald der `with`-Block endet — selbst nach einer Exception — schließt Python die Datei automatisch. Gib `encoding="utf-8"` an, damit Umlaute (`ä, ö, ü`) auf Windows und macOS/Linux identisch klappen.',
              analogy: '`with open(...)` ist wie eine selbstschließende Kühlschranktür: Selbst wenn dir drinnen die Milch herunterfällt, schnappt sie danach zuverlässig zu.',
              takeaway: 'Immer `with open(pfad, modus, encoding="utf-8") as f:` verwenden — nie `f.close()` vergessen!',
              pitfall: 'Modus `"w"` löscht eine vorhandene Datei sofort komplett leer! Zum Protokollieren nimm `"a"` (append).',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher Öffnungsmodus hängt neue Zeilen ans Ende einer bestehenden Logdatei an, ohne den alten Inhalt zu löschen?',
                options: ['"a" (append)', '"w" (write)', '"r" (read)'],
                correct: 0,
                why: '`"w"` überschreibt bestehende Dateien komplett, `"r"` erlaubt nur Lesen — nur `"a"` hängt hinten an.',
              },
            },
            {
              title: 'CSV sauber lesen mit csv.DictReader (statt .split(","))',
              text: 'Textzeilen naiv mit `zeile.split(",")` zu zerlegen bricht sofort, sobald ein Produktname selbst ein Komma enthält (`"Tee, grün",4.50`). Das Standardmodul **`csv`** behandelt Anführungszeichen und Zeilenumbrüche korrekt. Mit `csv.DictReader(quelle)` wird jede Zeile automatisch zum Dictionary mit den Spaltennamen aus Zeile 1 (z. B. `row["name"]`). Im Speicher kannst du Strings über `io.StringIO(csv_text)` genauso wie eine Datei an `csv.DictReader` übergeben.',
              analogy: 'Ein eigener `.split(",")`-Parser ist wie eine Schere mit verbundenen Augen; `csv.DictReader` respektiert die Anführungszeichen-Schutzhüllen.',
              takeaway: 'Für Tabellen immer das `csv`-Modul nutzen und Zahlenwerte explizit mit `int()`/`float()` konvertieren.',
              check: {
                type: 'tf',
                statement: '`csv.DictReader` nutzt die erste Zeile als Spaltenüberschriften und liefert jede weitere Zeile als Dictionary.',
                answer: true,
                why: 'Richtig! So greifst du lesbar per `row["preis"]` statt über fehleranfällige Spaltennummern `row[1]` zu.',
              },
            },
            {
              title: 'JSON lesen & schreiben: loads/dumps vs. load/dump',
              text: 'JSON ist das universelle Austauschformat für Konfigurationen und APIs. Merke dir das **`s`** für **String**: `json.loads(text)` wandelt einen JSON-String in Python-Objekte (`dict`/`list`/`int`/`bool`/`None`), `json.dumps(obj, indent=2)` macht daraus wieder schön eingerückten JSON-Text. Ohne `s` arbeiten `json.load(datei)` und `json.dump(obj, datei)` direkt auf einem geöffneten Datei-Handle. Bei defektem JSON fängst du gezielt `json.JSONDecodeError` ab.',
              analogy: '`loads`/`dumps` = „load/dump **s**tring“; `load`/`dump` ohne `s` = direkt mit einer Datei.',
              takeaway: '`s` = String (`loads`/`dumps`), ohne `s` = Datei (`load`/`dump`); JSON kennt keine Sets oder Tupel direkt.',
              check: {
                type: 'choice',
                q: 'Welche Funktion verwandelt einen JSON-Text `\'{"ok": true}\'` in ein Python-Dictionary `{"ok": True}`?',
                options: ['json.loads(...)', 'json.dumps(...)', 'json.dump(...)'],
                correct: 0,
                why: '`json.loads` („load string“) parst einen JSON-String zu Python-Datenstrukturen.',
              },
            },
          ],
          figures: [
            {
              caption: 'Sicherer Ablauf beim Lesen und Verarbeiten von Dateien in Python.',
              diagram: filePipelineDiagram,
            },
          ],
          example: {
            problem: 'Lies einen CSV-Text mit Spalten `artikel,preis` über `io.StringIO` und `csv.DictReader` ein und gib die Gesamtsumme zurück.',
            steps: [
              '`csv` und `io` importieren',
              '`reader = csv.DictReader(io.StringIO(csv_text.strip()))` erstellen',
              'Über alle Zeilen laufen und `float(row["preis"])` aufsummieren',
            ],
            code: 'import csv, io\n\ndef csv_summe(csv_text):\n    reader = csv.DictReader(io.StringIO(csv_text.strip()))\n    return round(sum(float(r["preis"]) for r in reader), 2)',
          },
          program: {
            lang: 'python',
            code: 'import json\nroh = \'{"kurs": "Python", "punkte": [10, 20]}\'\ndaten = json.loads(roh)\ndaten["summe"] = sum(daten["punkte"])\nneu = json.dumps(daten, sort_keys=True)',
            output: 'daten["summe"] -> 30',
            trace: [
              { line: 2, vars: { roh: 'JSON-String' }, note: 'JSON nutzt doppelte Anführungszeichen.' },
              { line: 3, vars: { daten: '{"kurs": "Python", "punkte": [10, 20]}' }, note: 'json.loads parst den String in ein Python-Dict.' },
              { line: 4, vars: { 'daten["summe"]': '30' }, note: 'Neues Feld summe wird aus der Liste berechnet.' },
              { line: 5, vars: { neu: '{"kurs": "Python", "punkte": [10, 20], "summe": 30}' }, note: 'json.dumps serialisiert wieder zu JSON-Text.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'CSV-Umsatz per DictReader summieren',
              task: 'Schreibe `csv_umsatz(csv_text)`, die einen CSV-String mit den Spalten `produkt,menge,preis` per `csv.DictReader(io.StringIO(...))` einliest und die Gesamtsumme (`int(r["menge"]) * float(r["preis"])`, gerundet auf 2 Stellen) zurückgibt.',
              starter: 'import csv\nimport io\n\ndef csv_umsatz(csv_text):\n    # Nutze csv.DictReader(io.StringIO(csv_text.strip()))\n    return 0.0\n',
              tests: [
                { call: 'csv_umsatz("produkt,menge,preis\\nTee,2,4.5\\nBuch,1,12.0")', expected: '21.0' },
                { call: 'csv_umsatz("produkt,menge,preis\\n\\"Tee, bio\\",3,2.5")', expected: '7.5' },
              ],
              hints: ['Summiere `int(row["menge"]) * float(row["preis"])` für jede Zeile im `DictReader` und nutze `round(..., 2)`.'],
              solution: 'import csv\nimport io\n\ndef csv_umsatz(csv_text):\n    reader = csv.DictReader(io.StringIO(csv_text.strip()))\n    total = sum(int(r["menge"]) * float(r["preis"]) for r in reader)\n    return round(total, 2)',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'JSON sicher parsen & filtern',
              task: 'Schreibe `aktive_namen(json_text)`: Parst `json_text` (eine JSON-Liste aus Objekten mit `name` und `aktiv`) per `json.loads` und gibt die Namen aller Einträge mit `aktiv == True` als Liste zurück. Bei ungültigem JSON (`json.JSONDecodeError`) gib `[]` zurück.',
              starter: 'import json\n\ndef aktive_namen(json_text):\n    # try / except json.JSONDecodeError\n    return []\n',
              tests: [
                { call: 'aktive_namen(\'[{"name":"Ada","aktiv":true},{"name":"Ben","aktiv":false}]\')', expected: "['Ada']" },
                { call: 'aktive_namen("{kaputt")', expected: '[]' },
              ],
              hints: ['Lade mit `json.loads(json_text)` in `try:`, fange `except json.JSONDecodeError: return []`, und filtere `[u["name"] for u in daten if u.get("aktiv")]`.'],
              solution: 'import json\n\ndef aktive_namen(json_text):\n    try:\n        daten = json.loads(json_text)\n    except json.JSONDecodeError:\n        return []\n    return [u["name"] for u in daten if u.get("aktiv")]',
            },
            makeLabelTask(
              'Ordne die 4 Stationen beim sicheren Datei- & JSON-Umgang mit `with open(...)` richtig zu.',
              filePipelineDiagram,
              [0, 1, 2, 3],
              ['Öffnen mit Context-Manager → Lesen → Verarbeiten → automatisches Schließen.'],
              'Der `with`-Block garantiert das automatische Schließen am Ende.',
            ),
            {
              type: 'spotError',
              prompt: 'Warum gehen beim Protokollieren neuer Ereignisse jedes Mal alle älteren Log-Einträge verloren?',
              steps: [
                'def logge(nachricht):',
                '    with open("app.log", "w", encoding="utf-8") as f:',
                '        f.write(nachricht + "\\n")',
              ],
              errorIndex: 1,
              fixes: [
                'Modus `"w"` überschreibt die Datei bei jedem Aufruf — zum Anhängen muss Modus `"a"` verwendet werden!',
                '`encoding="utf-8"` löscht bestehende Dateien automatisch.',
                'Statt `f.write(...)` muss `f.append(...)` genutzt werden.',
              ],
              correctFix: 0,
              hints: ['Welcher Unterschied besteht zwischen den Dateimodi `"w"` und `"a"`?'],
              explain: '`"w"` (write) leert eine bestehende Datei sofort. `"a"` (append) schreibt sauber ans Ende.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Funktion aus dem `json`-Modul ihrer exakten Aufgabe zu.',
              groups: ['JSON -> Python (Lesen)', 'Python -> JSON (Schreiben)'],
              items: [
                { text: 'json.loads(text)', group: 0 },
                { text: 'json.load(datei)', group: 0 },
                { text: 'json.dumps(obj)', group: 1 },
                { text: 'json.dump(obj, datei)', group: 1 },
              ],
              hints: ['`load` liest JSON in Python-Daten ein; `dump` schreibt Python-Daten als JSON aus.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 16: Textverarbeitung & Reguläre Ausdrücke (re) ---------- */
      {
        id: 'spy-l16',
        title: 'Textverarbeitung & Reguläre Ausdrücke (re-Modul)',
        goal: 'Textmuster mit Regulären Ausdrücken und Pythons re-Modul präzise suchen, extrahieren und bereinigen.',
        set: makeSet('spy-l16-set', now, {
          kind: 'java',
          topic: 'Reguläre Ausdrücke (Regex) & das re-Modul in Python',
          intro: 'Wenn `.find()` und `.replace()` an Grenzen stoßen — etwa bei Datumsformaten, Postleitzahlen oder Log-Fehlern — liefern Reguläre Ausdrücke präzise Muster-Power.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Server-Log-Ermittlung mit Regex',
            role: 'Site-Reliability-Engineer',
            setting: 'Aus tausenden Logzeilen musst du blitzschnell alle Fehlercodes (`ERR-404`), E-Mail-Adressen und Zeitstempel herausfiltern — und sensible Nummern anonymisieren.',
            goal: 'Raw-Strings, Zeichenklassen, Quantoren, Capture-Gruppen sowie `re.search`, `re.findall` und `re.sub` sicher einsetzen.',
          },
          glossary: [
            { term: 'Raw-String (r"...")', def: 'String-Präfix, bei dem Backslashes wie `\\d` oder `\\s` unverändert an die Regex-Engine weitergereicht werden.' },
            { term: 'Quantor', def: 'Wiederholungszeichen in Regex: `+` (1 oder mehr), `*` (0 oder mehr), `?` (0 oder 1), `{4}` (genau 4).' },
            { term: 'Capture-Gruppe (...)', def: 'Runde Klammern im Muster, um gezielt Teilbereiche eines Treffers auszulesen.' },
          ],
          hook: {
            title: 'Erst tippen: Was findet r"\\d{4}" in "Bestellung 2026 am 14.05."?',
            text: 'Du suchst mit `re.findall(r"\\d{4}", "Bestellung 2026 am 14.05.")` nach Ziffernfolgen.\nWelche Liste gibt Python zurück?',
            analogy: '`\\d{4}` ist wie eine Schablone mit genau vier Ziffern-Fenstern nebeneinander.',
            check: {
              type: 'choice',
              q: 'Was liefert `re.findall(r"\\d{4}", "Bestellung 2026 am 14.05.")`?',
              options: ['["2026"]', '["2026", "14", "05"]', '["1405"]'],
              correct: 0,
              why: 'Nur `"2026"` hat vier zusammenhängende Ziffern; `14` und `05` sind durch einen Punkt getrennt.',
            },
          },
          bites: [
            {
              title: 'Bausteine & Raw-Strings: \\d, \\w, \\s und Quantoren',
              text: 'Schreibe Regex-Muster in Python immer als **Raw-String** `r"..."`, damit Python `\\n` oder `\\b` nicht selbst umdeutet. Die wichtigsten Kürzel: **`\\d`** (Ziffer 0–9), **`\\w`** (Buchstabe, Ziffer, `_`), **`\\s`** (Leerzeichen/Tab), **`.`** (beliebiges Zeichen außer Zeilenumbruch). **Quantoren** bestimmen die Anzahl: **`+`** (mind. 1), **`*`** (0 oder mehr), **`?`** (optional), **`{n,m}`** (zwischen `n` und `m`-mal). Anker **`^`** und **`$`** binden an Anfang und Ende.',
              analogy: 'Zeichenklassen (`\\d`, `[A-Z]`) sagen *was* erlaubt ist; Quantoren (`+`, `{4}`) sagen *wie oft* es vorkommen darf.',
              takeaway: 'Immer `r"..."` nutzen! `\\d+` = ganze Zahl, `[A-Z]{2}\\d{4}` = zwei Großbuchstaben + vier Ziffern.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Welches Regex-Muster passt exakt auf eine 4-stellige Schweizer Postleitzahl (z. B. `"8001"`, aber nicht `"80012"`)?',
                options: ['r"^\\d{4}$"', 'r"\\d+"', 'r"^\\w{4}$"'],
                correct: 0,
                why: '`^` und `$` erzwingen, dass der gesamte Text aus genau 4 Ziffern (`\\d{4}`) besteht — `\\w` würde auch Buchstaben akzeptieren.',
              },
            },
            {
              title: 're.search, re.findall & re.sub in der Praxis',
              text: 'Das `re`-Modul hat drei Arbeitspferde: **`re.search(muster, text)`** sucht den **ersten** Treffer irgendwo im Text und liefert ein Match-Objekt (oder `None` — immer prüfen vor `.group()`!). **`re.findall(muster, text)`** liefert sofort eine **Liste aller Treffer**. **`re.sub(muster, ersatz, text)`** ersetzt jeden Treffer, ideal zum Bereinigen oder Anonymisieren (z. B. Ziffern durch `"*"` ersetzen).',
              pitfall: 'Verwechsle nicht `re.match()` (prüft nur ganz am **Anfang** des Texts!) mit `re.search()` (sucht im gesamten Text).',
              takeaway: '`re.search` = erster Treffer überall, `re.findall` = alle Treffer als Liste, `re.sub` = ersetzen.',
              check: {
                type: 'tf',
                statement: '`re.match(r"\\d+", "Nr. 42")` gibt `None` zurück, weil der Text nicht mit einer Ziffer beginnt.',
                answer: true,
                why: 'Genau! `re.match` prüft nur Position 0. Für eine Suche irgendwo im Text brauchst du `re.search`.',
              },
            },
            {
              title: 'Capture-Gruppen (...) & Greedy vs. Non-Greedy (*?)',
              text: 'Runde Klammern bilden **Capture-Gruppen**: Bei `m = re.search(r"(\\d{4})-(\\d{2})", "2026-08")` liefert `m.group(1)` das Jahr `"2026"` und `m.group(2)` den Monat `"08"`. Achtung bei Quantoren: `*` und `+` sind standardmäßig **greedy (gierig)** — `r"<.*>"` frisst bei `"<b>Hi</b>"` den ganzen Text bis zum letzten `>`! Mit angehängtem `?` (`r"<.*?>"`) wird der Quantor **non-greedy (sparsam)** und stoppt am ersten `>`.',
              analogy: 'Greedy (`.*`) ist ein hungriger Bär, der bis zum allerletzten möglichen Ziel schluckt; non-greedy (`.*?`) stoppt beim ersten Happen.',
              takeaway: 'Klammern `(...)` extrahieren Teilwerte; `.*?` und `.+?` verhindern zu gierige Treffer.',
              check: {
                type: 'choice',
                q: 'Was liefert `re.findall(r"<.*?>", "<b>A</b><i>B</i>")`?',
                options: ['["<b>", "</b>", "<i>", "</i>"]', '["<b>A</b><i>B</i>"]', '["A", "B"]'],
                correct: 0,
                why: 'Dank des non-greedy Quantors `.*?` stoppt jeder Treffer direkt am nächsten schließenden `>`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Kompakte Referenz der wichtigsten Regex-Bausteine für Pythons re-Modul.',
              diagram: {
                type: 'table',
                title: 'Regex-Kurzreferenz (re-Modul)',
                headers: ['Symbol', 'Bedeutung', 'Beispiel-Treffer'],
                rows: [
                  ['\\d / \\d+', 'Ziffer / eine oder mehr Ziffern', '"42", "2026"'],
                  ['\\w+', 'Wortzeichen (A-Z, a-z, 0-9, _)', '"user_1"'],
                  ['[A-Z]{2}', 'Genau 2 Großbuchstaben', '"CH", "DE"'],
                  ['^ ... $', 'Textanfang / Textende', 'Exakte Prüfung'],
                  ['(.*?)', 'Non-greedy Capture-Gruppe', 'Kleinster Teiltext'],
                ],
              },
            },
          ],
          example: {
            problem: 'Extrahiere alle Ticket-Nummern im Format `TKT-` gefolgt von 3 bis 5 Ziffern aus einer Logzeile.',
            steps: [
              'Raw-String definieren: `r"TKT-\\d{3,5}"`',
              'Mit `re.findall(...)` alle Vorkommen sammeln',
              'Ergebnisliste direkt zurückgeben',
            ],
            code: 'import re\n\ndef finde_tickets(text):\n    return re.findall(r"TKT-\\d{3,5}", text)',
          },
          program: {
            lang: 'python',
            code: 'import re\nlog = "User ada@ex.ch meldete ERR-404 und ERR-503"\ncodes = re.findall(r"ERR-\\d{3}", log)\nsauber = re.sub(r"\\d{3}", "XXX", log)',
            output: 'codes -> ["ERR-404", "ERR-503"]',
            trace: [
              { line: 2, vars: { log: '"User ada@ex.ch ... ERR-404 ... ERR-503"' }, note: 'Eingabe-Logzeile mit zwei Fehlercodes.' },
              { line: 3, vars: { codes: '["ERR-404", "ERR-503"]' }, note: 're.findall sammelt beide Treffer für ERR- gefolgt von 3 Ziffern.' },
              { line: 4, vars: { sauber: '"User ada@ex.ch meldete ERR-XXX und ERR-XXX"' }, note: 're.sub ersetzt jede 3-stellige Zahl durch XXX.' },
            ],
          },
          labs: [
            {
              type: 'regex',
              pattern: 'ERR-\\d{3}',
              sample: '2026-05-01 INFO Start\n2026-05-01 WARN ERR-404 Datei fehlt\n2026-05-02 FAIL ERR-503 Timeout\n2026-05-02 INFO OK-200',
              ask: 'Teste dein Regex-Muster live im RegEx-Labor: Finde zuerst alle `ERR-\\d{3}`-Fehlercodes und probiere danach ein Muster für die Datumsangaben `\\d{4}-\\d{2}-\\d{2}`!',
            },
          ],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Hashtags mit re.findall extrahieren',
              task: 'Schreibe `finde_hashtags(text)`, die mit `re.findall` alle Hashtags (`#` gefolgt von einem oder mehreren Wortzeichen `\\w+`) als Liste zurückgibt.',
              starter: 'import re\n\ndef finde_hashtags(text):\n    # Nutze re.findall mit einem Raw-String\n    return []\n',
              tests: [
                { call: 'finde_hashtags("Lerne #Python und #Data_Science!")', expected: "['#Python', '#Data_Science']" },
                { call: 'finde_hashtags("Kein Tag hier")', expected: '[]' },
              ],
              hints: ['Das Muster lautet `r"#\\w+"`.'],
              solution: 'import re\n\ndef finde_hashtags(text):\n    return re.findall(r"#\\w+", text)',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Ziffern anonymisieren (re.sub)',
              task: 'Schreibe `maskiere_ziffern(text)`, die jede einzelne Ziffer (`\\d`) im Text mit `re.sub` durch `"X"` ersetzt.',
              starter: 'import re\n\ndef maskiere_ziffern(text):\n    # Nutze re.sub\n    return text\n',
              tests: [
                { call: 'maskiere_ziffern("PIN: 4821")', expected: "'PIN: XXXX'" },
                { call: 'maskiere_ziffern("Kein Code")', expected: "'Kein Code'" },
              ],
              hints: ['`return re.sub(r"\\d", "X", text)` ersetzt jede Ziffer einzeln.'],
              solution: 'import re\n\ndef maskiere_ziffern(text):\n    return re.sub(r"\\d", "X", text)',
            },
            {
              type: 'spotError',
              prompt: 'Warum liefert `hat_zahl("Preis: 19 EUR")` hier immer `False`?',
              steps: [
                'import re',
                'def hat_zahl(text):',
                '    return re.match(r"\\d+", text) is not None',
              ],
              errorIndex: 2,
              fixes: [
                '`re.match` sucht nur ganz am Textanfang (Index 0) — für Zahlen mitten im Text muss `re.search` verwendet werden!',
                'Es fehlt ein `*` hinter `\\d+`.',
                '`is not None` ist in Python ungültig.',
              ],
              correctFix: 0,
              hints: ['Wo im String beginnt `"Preis: 19 EUR"` — mit einer Ziffer oder einem Buchstaben?'],
              explain: '`re.match` prüft nur Position 0. Mit `re.search(r"\\d+", text)` findet Python die `19` zuverlässig mitten im Text.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Regex-Anforderung dem passenden Muster zu.',
              groups: ['Ziffern / Zahlen', 'Wort / Kennung', 'Anker / Non-Greedy'],
              items: [
                { text: 'r"\\d{4}" (vierstellige Jahreszahl)', group: 0 },
                { text: 'r"\\d+\\.\\d{2}" (Preis wie 12.50)', group: 0 },
                { text: 'r"[A-Z]{2}-\\w+" (Produktcode)', group: 1 },
                { text: 'r"#[a-zA-Z0-9_]+" (Hashtag)', group: 1 },
                { text: 'r"^\\d{4}$" (exakt 4 Ziffern im gesamten Text)', group: 2 },
                { text: 'r"<.*?>" (einzelnes HTML-Tag sparsam matchen)', group: 2 },
              ],
              hints: ['`\\d` steht für Ziffern, `\\w` / `[A-Z]` für Wörter/Codes, `^`/`$`/`*?` für Grenzen und Non-Greedy.'],
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige den Python-Code zum Finden aller Zahlen und zum Ersetzen mehrfacher Leerzeichen.',
              text: 'zahlen = re.{{1}}(r"\\d+", text)\neinfach = re.{{2}}(r"\\s+", " ", text)',
              gaps: [['findall'], ['sub']],
              distractors: ['split', 'match'],
              hints: ['Alle Treffer als Liste: `findall`. Suchen & Ersetzen: `sub`.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('spy-st4-test', now, {
      kind: 'java',
      topic: 'Stufentest: OOP, Dateien, JSON & Regex',
      intro: 'Beweise dein Können mit Klassen, `@dataclass`, JSON/CSV und dem `re`-Modul.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Dataclass Rechteck mit Fläche',
          task: 'Definiere mit `@dataclass` eine Klasse `Rechteck` mit `breite: int` und `hoehe: int` sowie einer `@property` `flaeche`, die `breite * hoehe` zurückgibt.',
          starter: 'from dataclasses import dataclass\n\n@dataclass\nclass Rechteck:\n    breite: int\n    hoehe: int\n',
          tests: [
            { call: 'Rechteck(4, 6).flaeche', expected: '24' },
            { call: 'Rechteck(3, 5) == Rechteck(3, 5)', expected: 'True' },
          ],
          hints: ['Ergänze `@property` und `def flaeche(self): return self.breite * self.hoehe`.'],
          solution: 'from dataclasses import dataclass\n\n@dataclass\nclass Rechteck:\n    breite: int\n    hoehe: int\n\n    @property\n    def flaeche(self):\n        return self.breite * self.hoehe',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'JSON-Preise summieren',
          task: 'Schreibe `json_summe(text)`, die eine JSON-Liste aus Objekten `{"preis": ...}` mit `json.loads` parst und die Summe aller `preis`-Werte zurückgibt.',
          starter: 'import json\n\ndef json_summe(text):\n    return 0\n',
          tests: [
            { call: 'json_summe(\'[{"preis": 10}, {"preis": 25}]\')', expected: '35' },
            { call: 'json_summe("[]")', expected: '0' },
          ],
          hints: ['`return sum(x["preis"] for x in json.loads(text))`.'],
          solution: 'import json\n\ndef json_summe(text):\n    return sum(x["preis"] for x in json.loads(text))',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Jahreszahlen per Regex finden',
          task: 'Schreibe `jahre(text)`, die mit `re.findall` alle 4-stelligen Zahlen (`\\b\\d{4}\\b`) als Liste von Strings aus `text` extrahiert.',
          starter: 'import re\n\ndef jahre(text):\n    return []\n',
          tests: [
            { call: 'jahre("Von 1991 bis 2026 gewachsen, ID 12345")', expected: "['1991', '2026']" },
            { call: 'jahre("Keine Zahl")', expected: '[]' },
          ],
          hints: ['Nutze Wortgrenzen `\\b`: `re.findall(r"\\b\\d{4}\\b", text)`.'],
          solution: 'import re\n\ndef jahre(text):\n    return re.findall(r"\\b\\d{4}\\b", text)',
        },
        {
          type: 'spotError',
          prompt: 'Warum schließt diese Funktion die Datei nicht zuverlässig, wenn `json.load(f)` einen Fehler wirft?',
          steps: [
            'def lade_config(pfad):',
            '    f = open(pfad, encoding="utf-8")',
            '    daten = json.load(f)',
            '    f.close()',
            '    return daten',
          ],
          errorIndex: 1,
          fixes: [
            'Ohne `with open(pfad, encoding="utf-8") as f:` wird `f.close()` bei einer Exception übersprungen.',
            '`json.load` darf nicht auf UTF-8-Dateien laufen.',
            '`return daten` muss vor `f.close()` stehen.',
          ],
          correctFix: 0,
          hints: ['Was passiert mit Zeile 4, wenn Zeile 3 eine Exception auslöst?'],
        },
        {
          type: 'cloze',
          prompt: 'Ergänze Dunder-Methode und Context-Manager-Schlüsselwort.',
          text: 'class Box:\n    def {{1}}(self):\n        return len(self.inhalt)\n\n{{2}} open("daten.json", encoding="utf-8") as f:\n    cfg = json.load(f)',
          gaps: [['__len__'], ['with']],
          distractors: ['__size__', 'using'],
          hints: ['`len(obj)` ruft `__len__` auf; Dateien öffnet man in Python mit `with`.'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 4: Kontaktbuch mit @dataclass, JSON & Regex-Prüfung',
      brief: 'Entwickle ein sauberes Mini-Kontaktbuch in Python: Eine `@dataclass` `Kontakt(name, email)`, eine Regex-Validierung für E-Mail-Adressen sowie Export/Import im JSON-Format.',
      steps: [
        'Definiere `@dataclass class Kontakt` mit `name: str` und `email: str` sowie einer Methode `ist_gueltige_email(self) -> bool` mit `re.fullmatch`.',
        'Schreibe eine Klasse `Kontaktbuch`, die eine eigene Liste `self.kontakte` in `__init__` hält und `__len__` unterstützt.',
        'Implementiere `hinzufuegen(self, kontakt)` (lehnt ungültige E-Mails mit `ValueError` ab).',
        'Implementiere `als_json(self) -> str` (`json.dumps`) und `@classmethod def aus_json(cls, text: str)` (`json.loads`).',
      ],
      deliverable: 'code',
      starter: `from dataclasses import dataclass, asdict
import json
import re

EMAIL_RE = re.compile(r"^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$")

@dataclass
class Kontakt:
    name: str
    email: str

    def ist_gueltige_email(self) -> bool:
        # TODO: mit EMAIL_RE.fullmatch prüfen
        return False

class Kontaktbuch:
    def __init__(self):
        self.kontakte: list[Kontakt] = []

    def __len__(self) -> int:
        return len(self.kontakte)

    def hinzufuegen(self, kontakt: Kontakt) -> None:
        # TODO: Validieren & anhängen
        pass
`,
      rubric: [
        { criterion: 'Saubere @dataclass Kontakt inkl. Regex-Validierung mit Raw-String', points: 3 },
        { criterion: 'Kontaktbuch-Klasse mit eigenem Instanzattribut in __init__ und __len__', points: 2 },
        { criterion: 'Validierung in hinzufuegen (wirft ValueError bei ungültiger E-Mail)', points: 2 },
        { criterion: 'Korrekte JSON-Serialisierung und -Deserialisierung mit json.dumps / json.loads', points: 3 },
      ],
      solution: `from dataclasses import dataclass, asdict
import json
import re

EMAIL_RE = re.compile(r"^[\\w.-]+@[\\w.-]+\\.[a-zA-Z]{2,}$")

@dataclass
class Kontakt:
    name: str
    email: str

    def ist_gueltige_email(self) -> bool:
        return EMAIL_RE.fullmatch(self.email.strip()) is not None

class Kontaktbuch:
    def __init__(self):
        self.kontakte: list[Kontakt] = []

    def __len__(self) -> int:
        return len(self.kontakte)

    def hinzufuegen(self, kontakt: Kontakt) -> None:
        if not kontakt.ist_gueltige_email():
            raise ValueError(f"Ungültige E-Mail: {kontakt.email}")
        self.kontakte.append(kontakt)

    def als_json(self) -> str:
        return json.dumps([asdict(k) for k in self.kontakte], indent=2, ensure_ascii=False)

    @classmethod
    def aus_json(cls, text: str) -> "Kontaktbuch":
        buch = cls()
        for eintrag in json.loads(text):
            buch.hinzufuegen(Kontakt(eintrag["name"], eintrag["email"]))
        return buch`,
    },
  };
}

/* ============================================================================
   STAGE 5: GENERATOREN, FUNKTIONALES PYTHON, DEKORATOREN & DATENANALYSE (spy-st5)
   ============================================================================ */

function buildStage5(now: number): Stage {
  return {
    id: 'spy-st5',
    name: 'Stufe 5: Generatoren, Funktionales Python, Dekoratoren & Datenanalyse',
    goal: 'Mit Generatoren (yield) speichereffiziente Datenströme bauen, funktionale Werkzeuge und collections nutzen, Dekoratoren mit *args/**kwargs schreiben und Tabellen/Ausreißer in Python analysieren.',
    sheet: `# Python Stufe 5 – Spickzettel

- **Generatoren (\`yield\`):** Pausieren die Funktion und liefern Werte **lazy** (einen nach dem anderen) statt eine ganze Liste im RAM zu halten · Generator-Expression: \`(x * x for x in range(10**6))\`
- **Erschöpfung (Exhaustion):** Ein Generator lässt sich nur **einmal** durchlaufen — für einen zweiten Durchlauf neu erzeugen!
- **Funktionales Python:** \`sorted(daten, key=lambda x: x["preis"])\` · \`enumerate(liste, start=1)\` für Index + Element · \`zip(namen, punkte)\` zum Paaren · \`map\`/\`filter\`
- **\`collections\`:** \`Counter(woerter).most_common(3)\` zählt Häufigkeiten · \`defaultdict(list)\` gruppiert ohne manuelles \`if key not in d:\`
- **Closures, \`*args\`/\`**kwargs\` & Dekoratoren:** \`*args\` sammelt Positionsargumente als Tupel, \`**kwargs\` benannte als Dict · \`@functools.wraps(fn)\` bewahrt Namen/Docstring · \`@functools.lru_cache\` merkt sich teure Ergebnisse (Memoization)
- **Datenanalyse:** Gruppierte Aggregation (Summe/Mittelwert je Kategorie), robuster **Median** statt empfindlichem Mittelwert, **1,5·IQR-Regel** für Ausreißer`,
    lessons: [
      /* ---------- Lektion 17: Iteratoren, Generatoren (yield) & Speichereffizienz ---------- */
      {
        id: 'spy-l17',
        title: 'Iteratoren, Generatoren (yield) & Speichereffizienz',
        goal: 'Lazy Evaluation mit yield und Generator-Expressions verstehen, Speicherverbrauch drastisch senken und Generator-Erschöpfung sicher vermeiden.',
        set: makeSet('spy-l17-set', now, {
          kind: 'java',
          topic: 'Iteratoren, Generatoren (yield) & Lazy Evaluation',
          intro: 'Eine 10-GB-Logdatei passt nicht als Liste in den Arbeitsspeicher — Generatoren verarbeiten Zeile für Zeile mit nahezu null RAM-Verbrauch.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Speicherschonende Log-Streaming-Pipeline',
            role: 'Performance-Engineer',
            setting: 'Ein Analyse-Skript stürzt auf dem Produktionsserver mit `MemoryError` ab, weil es Millionen Datensätze zuerst als riesige Liste lädt.',
            goal: 'Listen-Pipelines auf `yield`-Generatoren und Generator-Expressions umstellen und den Schritt-für-Schritt-Ablauf von `next()` meistern.',
          },
          glossary: [
            { term: 'Iterator', def: 'Objekt, das mit `next(it)` das jeweils nächste Element liefert und am Ende `StopIteration` auslöst.' },
            { term: 'yield', def: 'Schlüsselwort in Generatorfunktionen: Gibt einen Wert zurück, friert alle lokalen Variablen ein und macht beim nächsten `next()` genau dort weiter.' },
            { term: 'Lazy Evaluation', def: 'Bedarfsweise Berechnung: Werte werden erst dann erzeugt, wenn sie tatsächlich angefordert werden.' },
          ],
          hook: {
            title: 'Erst tippen: Was liefert der zweite sum(g)-Aufruf?',
            text: 'Du erstellst eine Generator-Expression und summierst sie zweimal:\n```python\ng = (x * 2 for x in [1, 2, 3])\na = sum(g)\nb = sum(g)\n```\nWas steht am Ende in `b`?',
            analogy: 'Wie ein Ticket-Abreißblock: Hast du alle drei Tickets abgerissen, ist der Block beim zweiten Griff leer.',
            check: {
              type: 'choice',
              q: 'Welchen Wert hat `b` nach dem zweiten Aufruf `sum(g)`?',
              options: ['0', '12', 'None'],
              correct: 0,
              why: 'Der erste `sum(g)`-Aufruf verbraucht (erschöpft) alle Werte des Generators `g`. Beim zweiten Mal ist `g` leer → `sum([]) == 0`!',
            },
          },
          bites: [
            {
              title: 'Wie yield funktioniert: Pausieren statt Beenden',
              text: 'Ein normales `return` beendet eine Funktion endgültig und löscht alle lokalen Variablen. Eine Funktion mit **`yield`** gibt dagegen ein **Generator-Objekt** zurück! Bei jedem Aufruf von `next(gen)` (oder jedem Schritt einer `for`-Schleife) läuft der Code bis zum nächsten `yield`, liefert diesen einen Wert ab und **friert seinen kompletten Zustand ein**. Beim nächsten Schritt geht es exakt in der Zeile nach `yield` weiter — bis zum Ende (`StopIteration`).',
              analogy: 'Wie ein Lesezeichen im Buch: Statt dir das ganze 800-Seiten-Buch vorzulesen, liest der Generator eine Seite vor, steckt das Lesezeichen ein und wartet auf dein „Weiter!“.',
              takeaway: '`yield` pausiert eine Funktion und merkt sich lokale Variablen; `for x in gen:` ruft intern immer wieder `next(gen)` auf.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Was passiert, wenn du eine Generatorfunktion (mit `yield`) aufrufst, bevor du `next(gen)` oder eine `for`-Schleife startest?',
                options: [
                  'Sie liefert sofort ein Generator-Objekt zurück, ohne den Rumpf schon komplett durchzulaufen',
                  'Sie berechnet sofort alle Werte und speichert sie in einer Liste',
                  'Sie wirft sofort einen StopIteration-Fehler',
                ],
                correct: 0,
                why: 'Der Aufruf erzeugt nur den pausierten Generator — erst `next()` oder eine Iteration startet die Ausführung bis zum ersten `yield`.',
              },
            },
            {
              title: 'Generator-Expressions (...) vs. List Comprehensions [...]',
              text: 'Tauschst du bei einer Comprehension die eckigen Klammern `[...]` gegen runde `(...)`, entsteht eine **Generator-Expression**: `sum(x * x for x in range(1_000_000))`. Die List Comprehension `[x * x for x in range(1_000_000)]` baut zuerst eine Millionen-Liste im RAM auf (~8 MB), die Generator-Expression braucht dagegen nur wenige hundert Bytes — egal ob 1.000 oder 100 Millionen Elemente!',
              analogy: 'Liste = 10.000 Wasserflaschen gleichzeitig im Wohnzimmer stapeln; Generator = den Wasserhahn genau für das eine Glas aufdrehen, das du gerade trinkst.',
              takeaway: 'Wenn du Werte nur einmal direkt an `sum()`, `any()`, `all()`, `max()` oder `for` weitergibst, spare RAM mit einer Generator-Expression.',
              check: {
                type: 'tf',
                statement: '`sum(x * x for x in range(1000000))` benötigt deutlich weniger Arbeitsspeicher als `sum([x * x for x in range(1000000)])`.',
                answer: true,
                why: 'Genau! Die Generator-Expression erzeugt immer nur ein Element gleichzeitig statt eine 1-Million-Elemente-Liste im Speicher anzulegen.',
              },
            },
            {
              title: 'Erschöpfung (Exhaustion) & unendliche Ströme',
              text: 'Weil ein Generator sich keine vergangenen Werte merkt, kann er sogar **unendliche Folgen** darstellen (z. B. `while True: yield n; n += 1` — mit `itertools.islice` nimmst du einfach die ersten 10). Die Kehrseite: Ein Generator ist eine **Einbahnstraße**! Wenn du ein Ergebnis zweimal brauchst (z. B. erst `len(...)` und dann `sum(...)`), musst du entweder den Generator neu erstellen oder bewusst `list(gen)` materialisieren.',
              pitfall: 'Einen Generator erst mit `if any(g):` zu prüfen und danach `for x in g:` auszugeben, schluckt die bereits getesteten Elemente still weg!',
              takeaway: 'Generatoren sind Einmal-Ströme: unendlich skalierbar, aber nicht wiederverwendbar und ohne `len(g)` oder `g[0]`.',
              check: {
                type: 'choice',
                q: 'Welche Operation funktioniert auf einem Generator-Objekt `g = (x for x in range(5))` NICHT direkt?',
                options: ['g[0] (Indexzugriff) und len(g)', 'next(g)', 'for x in g:'],
                correct: 0,
                why: 'Ein Generator kennt weder seine Gesamtlänge noch alte/zukünftige Positionen — `len(g)` und `g[0]` werfen einen `TypeError`.',
              },
            },
          ],
          figures: [
            {
              caption: 'Lebenszyklus eines Python-Generators von der Quelle bis zu StopIteration.',
              diagram: generatorPipelineDiagram,
            },
          ],
          example: {
            problem: 'Schreibe einen Generator `gerade_bis(n)`, der alle geraden Zahlen von `0` bis `n` (inklusive) per `yield` liefert.',
            steps: [
              'Startwert `k = 0` setzen',
              'Solange `k <= n`: `yield k` ausgeben und `k += 2` erhöhen',
              'Mit `list(gerade_bis(6))` oder `for x in gerade_bis(6):` konsumieren',
            ],
            code: 'def gerade_bis(n):\n    k = 0\n    while k <= n:\n        yield k\n        k += 2',
          },
          program: {
            lang: 'python',
            code: 'def schritte():\n    yield 10\n    yield 20\ng = schritte()\na = next(g)\nb = next(g)\nsumme = a + b',
            output: 'a -> 10, b -> 20, summe -> 30',
            trace: [
              { line: 4, vars: { g: '<generator schritte>' }, note: 'Generator wird erstellt, noch keine Zeile im Rumpf lief.' },
              { line: 2, vars: { a: '10' }, note: 'Erstes next(g) läuft bis yield 10 und pausiert dort.' },
              { line: 3, vars: { a: '10', b: '20' }, note: 'Zweites next(g) macht genau nach Zeile 2 weiter bis yield 20.' },
              { line: 7, vars: { summe: '30' }, note: '10 + 20 = 30.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Countdown-Generator mit yield',
              task: 'Schreibe eine Generatorfunktion `countdown(n)`, die per `yield` die Zahlen von `n` rückwärts bis `1` liefert (bei `n <= 0` nichts).',
              starter: 'def countdown(n):\n    # Nutze while und yield\n    if False:\n        yield 0\n',
              tests: [
                { call: 'list(countdown(4))', expected: '[4, 3, 2, 1]' },
                { call: 'list(countdown(0))', expected: '[]' },
                { call: 'next(countdown(5))', expected: '5' },
              ],
              hints: ['Nutze `while n > 0: yield n; n -= 1`.'],
              solution: 'def countdown(n):\n    while n > 0:\n        yield n\n        n -= 1',
            },
            {
              type: 'trace',
              lang: 'python',
              prompt: 'Verfolge den eingefrorenen Zustand dieses Generators über mehrere `next()`-Aufrufe!',
              code: 'def verdoppler(start):\n    x = start\n    while True:\n        yield x\n        x = x * 2\ng = verdoppler(3)\nv1 = next(g)\nv2 = next(g)\nv3 = next(g)',
              steps: [
                { line: 6, vars: { g: '<generator>' }, note: 'Generator pausiert vor der ersten Zeile.' },
                { line: 4, vars: { x: 3, v1: 3 }, note: '1. next(g): yield liefert 3 und friert x = 3 ein.' },
                { line: 4, vars: { x: 6, v1: 3, v2: 6 }, note: '2. next(g): x wird 3 * 2 = 6, yield liefert 6.' },
                { line: 4, vars: { x: 12, v1: 3, v2: 6, v3: 12 }, note: '3. next(g): x wird 6 * 2 = 12, yield liefert 12.' },
              ],
              checkpoints: [
                { stepIndex: 2, ask: 'varValue', varName: 'v2', expected: '6', options: ['3', '6', '9'] },
                { stepIndex: 3, ask: 'varValue', varName: 'v3', expected: '12', options: ['9', '12', '18'] },
              ],
              hints: ['Nach jedem `yield x` macht der nächste `next(g)`-Aufruf direkt bei `x = x * 2` weiter.'],
              explain: 'Der Generator behält `x` zwischen den Aufrufen im Gedächtnis: `3 → 6 → 12`.',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Fibonacci-Generator',
              task: 'Schreibe eine Generatorfunktion `fib(anzahl)`, die genau die ersten `anzahl` Fibonacci-Zahlen (`0, 1, 1, 2, 3, 5, ...`) per `yield` erzeugt.',
              starter: 'def fib(anzahl):\n    a, b = 0, 1\n    # Schleife mit yield\n    if False:\n        yield 0\n',
              tests: [
                { call: 'list(fib(6))', expected: '[0, 1, 1, 2, 3, 5]' },
                { call: 'list(fib(1))', expected: '[0]' },
                { call: 'list(fib(0))', expected: '[]' },
              ],
              hints: ['In einer `for _ in range(anzahl):`-Schleife: `yield a`, dann `a, b = b, a + b`.'],
              solution: 'def fib(anzahl):\n    a, b = 0, 1\n    for _ in range(anzahl):\n        yield a\n        a, b = b, a + b',
            },
            {
              type: 'spotError',
              prompt: 'Warum gibt diese Auswertung für `werte = [10, 20, 30]` bei `gesamt` plötzlich `0` statt `60` aus?',
              steps: [
                'gen = (x for x in [10, 20, 30])',
                'groesste = max(gen)',
                'gesamt = sum(gen)',
                'print(groesste, gesamt)',
              ],
              errorIndex: 2,
              fixes: [
                '`max(gen)` hat den Generator bereits komplett geleert — bei `sum(gen)` ist er erschöpft und liefert `0`!',
                '`max()` funktioniert nicht mit Generator-Expressions.',
                '`sum()` benötigt immer mindestens 4 Elemente.',
              ],
              correctFix: 0,
              hints: ['Wie oft kannst du denselben Generator durchlaufen?'],
              explain: 'Ein Generator ist nach dem ersten Durchlauf leer. Für mehrere Auswertungen braucht man eine Liste oder zwei Durchläufe über die Quelle.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Eigenschaft entweder einer Liste (`[...]`) oder einem Generator (`(...)` / `yield`) zu.',
              groups: ['Liste (Eager / im RAM)', 'Generator (Lazy / Strom)'],
              items: [
                { text: 'Unterstützt len(x) und Indexzugriff x[-1]', group: 0 },
                { text: 'Kann beliebig oft in Schleifen durchlaufen werden', group: 0 },
                { text: 'Berechnet jedes Element erst beim Aufruf von next()', group: 1 },
                { text: 'Kann unendliche Zahlenfolgen mit konstantem RAM abbilden', group: 1 },
                { text: 'Erschöpft nach genau einem Durchlauf', group: 1 },
              ],
              hints: ['Listen halten alle Daten im Speicher; Generatoren produzieren on-demand und einmalig.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 18: Funktionales Python & collections ---------- */
      {
        id: 'spy-l18',
        title: 'Funktionales Python: lambda, zip, enumerate & collections',
        goal: 'Daten mit lambda-Sortierschlüsseln, zip/enumerate, map/filter sowie Counter und defaultdict elegant verarbeiten.',
        set: makeSet('spy-l18-set', now, {
          kind: 'java',
          topic: 'Funktionales Python & das collections-Modul',
          intro: 'Statt verschachtelter Index-Schleifen und manueller Zähl-Dictionaries bietet Python ausdrucksstarke Built-ins und die Spezialcontainer in `collections`.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Wort- & Bestell-Analyse ohne Boilerplate',
            role: 'Python-Data-Developer',
            setting: 'Du analysierst Kundenbewertungen und Produktkataloge: Die häufigsten Schlagwörter zählen, nach Preis sortieren und Artikel nach Kategorie gruppieren.',
            goal: '`lambda`, `zip`, `enumerate`, `Counter` und `defaultdict` sicher kombinieren.',
          },
          glossary: [
            { term: 'lambda', def: 'Anonyme Einzeiler-Funktion ohne `def`, ideal als Sortierschlüssel: `sorted(items, key=lambda x: x["preis"])`.' },
            { term: 'zip() / enumerate()', def: '`enumerate(xs)` liefert `(index, element)`-Paare; `zip(a, b)` verknüpft mehrere Listen elementweise.' },
            { term: 'Counter / defaultdict', def: 'Spezial-Dictionaries aus `collections`: `Counter` zählt Häufigkeiten automatisch; `defaultdict(list)` legt fehlende Listen selbst an.' },
          ],
          hook: {
            title: 'Erst tippen: Was liefert list(zip(["A", "B", "C"], [10, 20]))?',
            text: 'Zwei Listen sind unterschiedlich lang und werden mit `zip` kombiniert:\n```python\npaare = list(zip(["A", "B", "C"], [10, 20]))\n```\nWas steht in `paare`?',
            analogy: 'Wie ein Reißverschluss: Sobald eine Seite keine Zähne mehr hat, stoppt das Zusammenfügen sauber.',
            check: {
              type: 'choice',
              q: 'Was ergibt `list(zip(["A", "B", "C"], [10, 20]))`?',
              options: ['[("A", 10), ("B", 20)]', '[("A", 10), ("B", 20), ("C", None)]', 'IndexError'],
              correct: 0,
              why: '`zip()` stoppt standardmäßig bei der **kürzesten** Eingabe! (Mit `strict=True` ab Python 3.10 würdest du stattdessen einen `ValueError` erzwingen.)',
            },
          },
          bites: [
            {
              title: 'lambda, sorted(key=...), map & filter',
              text: 'Mit **`lambda x: x["preis"]`** schreibst du eine winzige Einweg-Funktion direkt an Ort und Stelle. Ihr Lieblingsplatz ist der `key`-Parameter von `sorted()`, `min()` und `max()`: `sorted(produkte, key=lambda p: p["preis"])` sortiert Dictionaries sauber nach dem Preis! `map(fn, xs)` wendet `fn` auf jedes Element an, `filter(pred, xs)` behält nur Treffer — beide liefern faule Iteratoren (im Alltag sind Comprehensions oft noch lesbarer).',
              analogy: '`key=lambda p: p["preis"]` klebt jedem Objekt ein kleines Sortier-Etikett auf die Stirn, nach dem Python die Reihe ordnet.',
              takeaway: '`lambda` gehört in kurze Einzeiler (wie `key=...`) — für alles mit Namen oder mehreren Zeilen immer `def` nutzen!',
              check: {
                type: 'choice',
                q: 'Wie sortierst du eine Liste von Wörtern `woerter` nach ihrer **Länge** (kürzeste zuerst)?',
                options: ['sorted(woerter, key=len)', 'sorted(woerter, len)', 'woerter.sort(lambda: len)'],
                correct: 0,
                why: 'Der Parameter heißt `key=...` — und jede Funktion wie `len` (oder ein `lambda`) kann direkt als Schlüssel übergeben werden!',
              },
            },
            {
              title: 'Pythonisches Iterieren mit enumerate() & zip()',
              text: 'Vergiss `for i in range(len(liste)):`! Brauchst du Nummer **und** Element gleichzeitig, schreibst du **`for idx, wert in enumerate(liste, start=1):`**. Willst du zwei zusammengehörige Listen parallel durchlaufen (`namen` und `punkte`), verbindest du sie mit **`for name, p in zip(namen, punkte):`**. Beide liefern saubere Tupel zum direkten Entpacken und verhindern Off-by-one-Fehler.',
              analogy: '`enumerate` klebt laufende Startnummern auf die Läufer; `zip` lässt zwei Läufer-Reihen Arm in Arm paarweise ins Ziel laufen.',
              takeaway: 'Index + Wert → `enumerate()`; parallele Listen → `zip()`.',
              check: {
                type: 'tf',
                statement: '`for i, x in enumerate(["a", "b"], start=1):` liefert im ersten Durchlauf `i = 1` und `x = "a"`.',
                answer: true,
                why: 'Genau! Mit `start=1` beginnt die Nummerierung direkt bei `1` statt bei `0`.',
              },
            },
            {
              title: 'collections.Counter & collections.defaultdict',
              text: 'Aus dem Standardmodul `collections` sparen zwei Spezial-Dictionaries hunderte Zeilen Code: **`Counter(elemente)`** zählt automatisch jedes Vorkommen (`Counter("banana")` → `{"a": 3, "n": 2, "b": 1}`) und liefert mit `.most_common(2)` sofort die Top 2! **`defaultdict(list)`** erzeugt beim ersten Zugriff auf einen neuen Schlüssel automatisch eine leere Liste — so wird Gruppieren zum Zweizeiler: `gruppen[kategorie].append(item)`.',
              analogy: '`defaultdict(list)` ist ein Aktenschrank, der eine neue Hängemappe magisch selbst einhängt, sobald du das erste Blatt für eine neue Kategorie hineinlegst.',
              takeaway: 'Häufigkeiten zählen → `Counter`; Elemente nach Schlüssel gruppieren → `defaultdict(list)`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welches Ergebnis liefert `Counter(["a", "b", "a", "c", "a"]).most_common(1)`?',
                options: ['[("a", 3)]', '{"a": 3}', '"a"'],
                correct: 0,
                why: '`.most_common(n)` gibt eine Liste aus `(element, anzahl)`-Tupeln zurück, absteigend nach Häufigkeit sortiert.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier wichtigsten funktionalen Werkzeuge und collections-Helfer im Vergleich.',
              diagram: {
                type: 'compare',
                title: 'Funktionales Python & collections',
                columns: [
                  { title: 'zip & enumerate', items: ['enumerate(xs, start=1)', 'zip(namen, punkte)', 'Kein range(len(...)) nötig'] },
                  { title: 'lambda & sorted', items: ['sorted(xs, key=lambda d: d["p"])', 'min/max mit key=...', 'Original bleibt unverändert'] },
                  { title: 'Counter & defaultdict', items: ['Counter(xs).most_common(3)', 'defaultdict(list) zum Gruppieren', 'Kein if k not in d: Boilerplate'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Gruppiere eine Liste aus `(kategorie, produkt)`-Tupeln in ein Dictionary `kategorie -> [produkte]`.',
            steps: [
              '`from collections import defaultdict` importieren',
              '`gruppen = defaultdict(list)` anlegen',
              'In der Schleife einfach `gruppen[kat].append(prod)` aufrufen und als `dict(gruppen)` zurückgeben',
            ],
            code: 'from collections import defaultdict\n\ndef gruppiere(paare):\n    gruppen = defaultdict(list)\n    for kat, prod in paare:\n        gruppen[kat].append(prod)\n    return dict(gruppen)',
          },
          program: {
            lang: 'python',
            code: 'from collections import Counter\nwoerter = ["py", "sql", "py", "git", "py", "sql"]\nzaehler = Counter(woerter)\ntop2 = zaehler.most_common(2)\npaare = list(zip(["A", "B"], [10, 20]))',
            output: 'top2 -> [("py", 3), ("sql", 2)]',
            trace: [
              { line: 2, vars: { woerter: '6 Wörter' }, note: 'Eingabeliste mit mehrfachen Vorkommen.' },
              { line: 3, vars: { zaehler: 'Counter({"py": 3, "sql": 2, "git": 1})' }, note: 'Counter zählt alle Elemente in einem Durchgang.' },
              { line: 4, vars: { top2: '[("py", 3), ("sql", 2)]' }, note: 'most_common(2) liefert die beiden häufigsten Wörter.' },
              { line: 5, vars: { paare: '[("A", 10), ("B", 20)]' }, note: 'zip verknüpft beide Listen paarweise.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Top-Wörter mit Counter bestimmen',
              task: 'Schreibe `top_woerter(text, n=2)`: Wandle `text` in Kleinbuchstaben um, zerlege per `.split()`, zähle mit `collections.Counter` und gib `.most_common(n)` zurück.',
              starter: 'from collections import Counter\n\ndef top_woerter(text, n=2):\n    # Counter und most_common nutzen\n    return []\n',
              tests: [
                { call: 'top_woerter("Py data py AI py data", 2)', expected: "[('py', 3), ('data', 2)]" },
                { call: 'top_woerter("einzel", 1)', expected: "[('einzel', 1)]" },
              ],
              hints: ['`return Counter(text.lower().split()).most_common(n)`.'],
              solution: 'from collections import Counter\n\ndef top_woerter(text, n=2):\n    return Counter(text.lower().split()).most_common(n)',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Produkte nach Preis sortieren & mit zip paaren',
              task: 'Schreibe `sortierte_namen(namen, preise)`, die `namen` und `preise` per `zip` kombiniert, aufsteigend nach Preis sortiert und nur die sortierten Namen als Liste zurückgibt.',
              starter: 'def sortierte_namen(namen, preise):\n    # zip + sorted(..., key=lambda ...) nutzen\n    return []\n',
              tests: [
                { call: 'sortierte_namen(["Buch", "Stift", "Block"], [15, 2, 6])', expected: "['Stift', 'Block', 'Buch']" },
                { call: 'sortierte_namen([], [])', expected: '[]' },
              ],
              hints: ['Sortiere `zip(namen, preise)` mit `key=lambda x: x[1]` und extrahiere `[n for n, _ in ...]`.'],
              solution: 'def sortierte_namen(namen, preise):\n    paare = sorted(zip(namen, preise), key=lambda x: x[1])\n    return [name for name, _ in paare]',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Aufgabe dem passendsten Python-Werkzeug zu.',
              groups: ['enumerate / zip', 'Counter / defaultdict', 'sorted(..., key=lambda ...)'],
              items: [
                { text: 'Positionsnummer (ab 1) und Element gemeinsam durchlaufen', group: 0 },
                { text: 'Zwei parallele Spalten (Datum, Umsatz) paarweise verbinden', group: 0 },
                { text: 'Die 5 häufigsten Fehlercodes in einem Log ermitteln', group: 1 },
                { text: 'Kunden ohne manuelle Key-Prüfung nach Land in Listen sammeln', group: 1 },
                { text: 'Liste von Dictionaries absteigend nach Punktzahl ordnen', group: 2 },
                { text: 'Dateinamen nach ihrer Dateiendung sortieren', group: 2 },
              ],
              hints: ['Iterieren → `enumerate`/`zip`; Zählen/Gruppieren → `collections`; individuelles Ordnen → `key=lambda`.'],
            },
            {
              type: 'cloze',
              prompt: 'Ergänze `defaultdict` und `enumerate` in diesem Gruppierungs- und Nummerierungscode.',
              text: 'gruppen = {{1}}(list)\nfor nr, name in {{2}}(teilnehmer, start=1):\n    gruppen[name[0]].append((nr, name))',
              gaps: [['defaultdict'], ['enumerate']],
              distractors: ['Counter', 'zip'],
              hints: ['Automatische Listen pro Key: `defaultdict`. Nummer + Element ab 1: `enumerate`.'],
            },
            {
              type: 'spotError',
              prompt: 'Warum verändert dieser Code die ursprüngliche Liste `daten` nicht, obwohl er das Ergebnis nicht speichert?',
              steps: [
                'daten = [{"n": "B", "p": 20}, {"n": "A", "p": 5}]',
                'sorted(daten, key=lambda x: x["p"])',
                'erstes = daten[0]["n"]',
              ],
              errorIndex: 1,
              fixes: [
                '`sorted(...)` gibt eine **neue** sortierte Liste zurück und lässt `daten` unverändert — man muss `daten = sorted(...)` zuweisen!',
                '`lambda x: x["p"]` darf nicht auf Dictionaries angewendet werden.',
                '`daten[0]["n"]` ist ein ungültiger Index.',
              ],
              correctFix: 0,
              hints: ['Unterscheide `liste.sort()` (in-place) von `sorted(liste)` (neue Liste als Rückgabewert).'],
              explain: '`sorted()` ändert das Original nie in-place, sondern liefert eine neue Liste zurück.',
            },
          ],
        }),
      },

      /* ---------- Lektion 19: Dekoratoren, Closures & *args / **kwargs ---------- */
      {
        id: 'spy-l19',
        title: 'Dekoratoren (@timer, @lru_cache), Closures & *args / **kwargs',
        goal: 'Funktionen als Objekte und Closures verstehen, beliebige Argumente mit *args/**kwargs weiterleiten und wiederverwendbare Dekoratoren sowie @lru_cache anwenden.',
        set: makeSet('spy-l19-set', now, {
          kind: 'java',
          topic: 'Closures, *args/**kwargs & Dekoratoren in Python',
          intro: 'Ob `@dataclass`, `@property`, `@lru_cache` oder Web-Routen wie `@app.get("/users")`: Dekoratoren sind eines der elegantesten Werkzeuge in Python.',
          style: 'classic',
          format: 'deepdive',
          mission: {
            title: 'Wiederverwendbare Wrapper & Turbo-Caching',
            role: 'Senior-Python-Developer',
            setting: 'Mehrere Funktionen brauchen automatische Aufrufzählung, Laufzeitmessung und Ergebnis-Caching — ohne jede einzelne Funktion mit Copy-Paste-Code zuzukleistern.',
            goal: 'Closures, `*args`/`**kwargs`, `@functools.wraps` und `@functools.lru_cache` sicher durchblicken und selbst implementieren.',
          },
          glossary: [
            { term: 'Closure', def: 'Eine innere Funktion, die sich Variablen aus dem umschließenden Funktions-Scope dauerhaft merkt.' },
            { term: '*args / **kwargs', def: '`*args` sammelt beliebige Positionsargumente als Tupel; `**kwargs` sammelt beliebige benannte Argumente als Dictionary.' },
            { term: 'Dekorator (@dec)', def: 'Funktion, die eine andere Funktion entgegennimmt, sie mit Zusatzverhalten umhüllt (`wrapper`) und zurückgibt.' },
          ],
          hook: {
            title: 'Erst tippen: Was bedeutet die @-Syntax wirklich?',
            text: 'Wenn du in Python schreibst:\n```python\n@mein_dekorator\ndef gruss():\n    return "Hi"\n```\nWelchem normalen Python-Ausdruck entspricht das exakt?',
            analogy: 'Das `@` ist wie Geschenkpapier: Es wickelt deine Funktion direkt bei der Definition in den Dekorator ein.',
            check: {
              type: 'choice',
              q: 'Wozu ist `@mein_dekorator` direkt über `def gruss():` exakt äquivalent?',
              options: [
                'gruss = mein_dekorator(gruss)',
                'mein_dekorator = gruss()',
                'gruss.append(mein_dekorator)',
              ],
              correct: 0,
              why: '`@dec` über `def fn():` ist reiner syntaktischer Zucker für `fn = dec(fn)`!',
            },
          },
          bites: [
            {
              title: 'Funktionen als Werte & Closures',
              text: 'In Python sind Funktionen vollwertige Objekte: Du kannst sie in Variablen speichern, als Argumente übergeben und sogar **aus anderen Funktionen zurückgeben**. Greift eine innere Funktion `def innen(x): return x * faktor` auf die äußere Variable `faktor` zu, bildet sie eine **Closure**: Auch nachdem die äußere Funktion `baue_multiplikator(3)` längst fertig ist, bleibt `faktor = 3` in `mal_drei` lebendig!',
              analogy: 'Eine Closure ist wie ein Rucksack, den die innere Funktion beim Verlassen der Fabrik mitnimmt — darin steckt sicher verpackt der Wert `faktor`.',
              takeaway: 'Innere Funktionen merken sich Variablen aus ihrer äußeren Funktion (Closure).',
              check: {
                type: 'choice',
                q: 'Was liefert `mal_drei(5)`, wenn `baue_multiplikator(3)` eine innere Funktion `def innen(x): return x * faktor` zurückgibt?',
                options: ['15', '8', 'NameError'],
                correct: 0,
                why: 'Die zurückgegebene innere Funktion schließt `faktor = 3` in ihrer Closure ein → `5 * 3 = 15`.',
              },
            },
            {
              title: 'Flexible Signaturen mit *args und **kwargs',
              text: 'Damit ein Wrapper **jede** Funktion — egal ob sie 0, 2 oder 5 Parameter hat — einhüllen kann, sammelt er alle Argumente mit **`*args`** (Tupel der Positionsargumente) und **`**kwargs`** (Dictionary der benannten Argumente) ein und reicht sie mit **`fn(*args, **kwargs)`** (Unpacking!) exakt weiter. Die Namen `args` und `kwargs` sind Konvention — entscheidend sind die Sterne `*` und `**`!',
              pitfall: 'Reicht dein Wrapper `fn(args, kwargs)` *ohne Sterne* weiter, übergibt er ein Tupel und ein Dict statt der entpackten Einzelargumente!',
              takeaway: 'In der Definition packen `*args`/`**kwargs` ein; beim Weiterreichen entpacken `*args`/`**kwargs` wieder aus.',
              check: {
                type: 'tf',
                statement: 'In `def f(*args, **kwargs):` ist `args` immer ein Tupel (`tuple`) und `kwargs` immer ein Dictionary (`dict`).',
                answer: true,
                why: 'Genau! `*args` sammelt Positionsargumente im Tupel, `**kwargs` sammelt Schlüsselwort-Argumente im Dictionary.',
              },
            },
            {
              title: 'Eigene Dekoratoren, @functools.wraps & @lru_cache',
              text: 'Ein Dekorator definiert innen `wrapper(*args, **kwargs)`, führt Vor-/Nacharbeit aus (z. B. Zeitmessung mit `time.perf_counter()`), ruft `res = fn(*args, **kwargs)` auf und **gibt `res` zurück**! Setze immer **`@functools.wraps(fn)`** über `wrapper`, damit `fn.__name__` und Docstring erhalten bleiben. Und für rekursive oder teure reine Funktionen bringt Python **`@functools.lru_cache(maxsize=None)`** mit: Es speichert Ergebnisse zu bereits gesehenen Eingaben im Cache (Memoization) und macht z. B. rekursives Fibonacci millionenfach schneller!',
              pitfall: 'Vergisst ein Dekorator `return res` im `wrapper`, liefert die dekorierte Funktion still nur noch `None`!',
              takeaway: 'Dekorator-Rezept: `@wraps(fn)` → `wrapper(*args, **kwargs)` → `res = fn(*args, **kwargs)` → `return res`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wofür sorgt `@functools.lru_cache` über einer reinen Funktion?',
                options: [
                  'Es speichert Rückgabewerte zu bereits berechneten Argumenten zwischen (Memoization), um doppelte Rechenarbeit zu sparen',
                  'Es führt die Funktion automatisch in einer Endlosschleife aus',
                  'Es löscht alle lokalen Variablen nach jedem Aufruf aus dem RAM',
                ],
                correct: 0,
                why: '`lru_cache` merkt sich `(Argumente -> Ergebnis)` und liefert bei gleichem Aufruf sofort den gecachten Wert zurück.',
              },
            },
          ],
          figures: [
            {
              caption: 'So umhüllt ein Python-Dekorator eine Originalfunktion Schritt für Schritt.',
              diagram: decoratorFlowDiagram,
            },
          ],
          example: {
            problem: 'Baue einen Dekorator `@verdopple_ergebnis`, der den numerischen Rückgabewert einer Funktion verdoppelt und `@wraps(fn)` nutzt.',
            steps: [
              '`from functools import wraps` importieren',
              'Im Dekorator `wrapper(*args, **kwargs)` mit `@wraps(fn)` definieren',
              '`return fn(*args, **kwargs) * 2` zurückgeben und `wrapper` liefern',
            ],
            code: 'from functools import wraps\n\ndef verdopple_ergebnis(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs) * 2\n    return wrapper',
          },
          program: {
            lang: 'python',
            code: 'from functools import wraps\ndef plus_eins(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs) + 1\n    return wrapper\n@plus_eins\ndef add(a, b): return a + b\nerg = add(2, 3)',
            output: 'erg -> 6',
            trace: [
              { line: 7, vars: { add: 'wrapper um Original-add' }, note: '@plus_eins ersetzt add durch wrapper.' },
              { line: 9, vars: { args: '(2, 3)', kwargs: '{}' }, note: 'add(2, 3) ruft wrapper(2, 3) auf.' },
              { line: 5, vars: { 'fn(2, 3)': '5', rueckgabe: '6' }, note: 'Original liefert 5, wrapper addiert 1 → 6.' },
              { line: 9, vars: { erg: '6' }, note: 'erg erhält 6.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Dekorator für Großschreibung bauen',
              task: 'Schreibe einen Dekorator `laut(fn)` (mit `functools.wraps`), der den String-Rückgabewert von `fn(*args, **kwargs)` mit `.upper()` in Großbuchstaben zurückgibt.',
              starter: 'from functools import wraps\n\ndef laut(fn):\n    # Definiere wrapper(*args, **kwargs) mit @wraps(fn)\n    return fn\n',
              tests: [
                { call: '(laut(lambda name: f"hallo {name}"))("ada")', expected: "'HALLO ADA'" },
                { call: 'laut(lambda: "ok").__name__', expected: "'<lambda>'" },
              ],
              hints: ['Im `wrapper(*args, **kwargs)`: `return fn(*args, **kwargs).upper()`. Vergiss `return wrapper` nicht!'],
              solution: 'from functools import wraps\n\ndef laut(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return fn(*args, **kwargs).upper()\n    return wrapper',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Closure-Fabrik & *args-Summe',
              task: 'Schreibe `skaliere_summe(faktor)`, die eine Funktion `berechne(*args)` zurückgibt, welche `sum(args) * faktor` berechnet.',
              starter: 'def skaliere_summe(faktor):\n    # Innere Funktion mit *args zurückgeben\n    def berechne(*args):\n        return 0\n    return berechne\n',
              tests: [
                { call: 'skaliere_summe(10)(1, 2, 3)', expected: '60' },
                { call: 'skaliere_summe(2)(5)', expected: '10' },
                { call: 'skaliere_summe(5)()', expected: '0' },
              ],
              hints: ['In `berechne(*args)` reicht `return sum(args) * faktor` — `faktor` kommt aus der Closure!'],
              solution: 'def skaliere_summe(faktor):\n    def berechne(*args):\n        return sum(args) * faktor\n    return berechne',
            },
            makeLabelTask(
              'Ordne die 5 Schritte im Ablauf eines Python-Dekorators der Grafik richtig zu.',
              decoratorFlowDiagram,
              [0, 1, 2, 3, 4],
              ['Originalfunktion → Wrapper erstellen → Vorarbeit → Original aufrufen → Nacharbeit & Rückgabe.'],
              'Ein Dekorator umhüllt `fn` in `wrapper(*args, **kwargs)` und reicht das Ergebnis sauber zurück.',
            ),
            {
              type: 'spotError',
              prompt: 'Warum liefert `addiere(3, 4)` nach dem Dekorieren plötzlich `None` statt `7`?',
              steps: [
                'def log_aufruf(fn):',
                '    def wrapper(*args, **kwargs):',
                '        print("Aufruf:", fn.__name__)',
                '        fn(*args, **kwargs)',
                '    return wrapper',
              ],
              errorIndex: 3,
              fixes: [
                'In Zeile 4 fehlt `return`: `return fn(*args, **kwargs)` — sonst verwirft `wrapper` das Ergebnis und gibt `None` zurück!',
                '`print(...)` darf nicht in einem Dekorator stehen.',
                '`return wrapper` muss `return wrapper()` heißen.',
              ],
              correctFix: 0,
              hints: ['Was gibt eine Python-Funktion ohne `return` am Ende zurück?'],
              explain: 'Ohne `return fn(*args, **kwargs)` wird das Ergebnis der Originalfunktion zwar berechnet, aber nie zurückgeliefert.',
            },
            {
              type: 'order',
              prompt: 'Bringe die Zeilen eines sauberen `@functools.wraps`-Dekorators in die richtige Reihenfolge.',
              items: [
                'def verdopple(fn):',
                '    @wraps(fn)',
                '    def wrapper(*args, **kwargs):',
                '        return fn(*args, **kwargs) * 2',
                '    return wrapper',
              ],
              hints: ['Erst äußere Funktion, dann `@wraps(fn)`, dann `def wrapper`, dann Aufruf mit `return`, am Schluss `return wrapper`.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 20: Datenanalyse-Denken in Python ---------- */
      {
        id: 'spy-l20',
        title: 'Datenanalyse-Denken in Python (Tabellen, Aggregation & Ausreißer)',
        goal: 'Tabellarische Datensätze in Python sauber gruppieren und aggregieren, Mittelwert vs. Median unterscheiden und Ausreißer erkennen.',
        set: makeSet('spy-l20-set', now, {
          kind: 'java',
          topic: 'Datenanalyse in Python: Gruppierung, Median & Ausreißer',
          intro: 'Noch bevor du `pandas` installierst, lernst du die Denkweise hinter jeder Datenanalyse: sauberes Bereinigen, Gruppieren (Group-By) und robuste Kennzahlen.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Umsatz- & Messdaten-Detektiv',
            role: 'Data-Analyst',
            setting: 'Der durchschnittliche Lieferwert ist plötzlich verdoppelt — ein einzelner Sensor- oder Tippfehler verfälscht den ganzen Monatsbericht!',
            goal: 'Tabellen nach Kategorien aggregieren, Median mit `statistics.median` berechnen und Ausreißer per IQR-Regel entlarven.',
          },
          glossary: [
            { term: 'Aggregation (Group-By)', def: 'Zusammenfassen vieler Zeilen je Kategorie zu Kennzahlen wie Summe, Anzahl oder Mittelwert.' },
            { term: 'Median', def: 'Der mittlere Wert einer sortierten Zahlenreihe — bleibt selbst bei extremen Ausreißern stabil.' },
            { term: 'Interquartilsabstand (IQR)', def: 'Spannweite der mittleren 50 % der Daten ($Q_3 - Q_1$); Grundlage der 1,5·IQR-Ausreißerregel.' },
          ],
          hook: {
            title: 'Erst tippen: Mittelwert vs. Median bei einem Ausreißer',
            text: 'Fünf Lieferzeiten in Minuten: `[10, 12, 13, 15, 200]`.\nWie groß ist der **Median** im Vergleich zum Mittelwert (`50.0`)?',
            analogy: 'Wenn vier Leute 10–15 € in der Tasche haben und eine Person 200 €, hat im „Durchschnitt“ jeder 50 € — der Median zeigt ehrlich die typische Mitte.',
            check: {
              type: 'choice',
              q: 'Was ist der Median der sortierten Liste `[10, 12, 13, 15, 200]`?',
              options: ['13', '50', '15'],
              correct: 0,
              why: 'Bei 5 sortierten Werten ist exakt der 3. Wert (`13`) der Median — völlig unbeeindruckt von dem Extremwert `200`!',
            },
          },
          bites: [
            {
              title: 'Tabellen als Liste von Dictionaries & Group-By-Aggregation',
              text: 'In reinem Python bildet eine Liste von Dictionaries eine Datentabelle ab: `rows = [{"stadt": "Bern", "umsatz": 120}, {"stadt": "Bern", "umsatz": 80}]`. Für ein **Group-By** sammelst du mit `defaultdict(list)` alle Werte je Schlüssel (z. B. `"stadt"`) und berechnest danach je Gruppe `sum(xs)`, `len(xs)` oder `sum(xs) / len(xs)`. Genau dieses Muster steckt später auch hinter `df.groupby("stadt")["umsatz"].mean()` in `pandas`!',
              analogy: 'Wie Belege nach Abteilungen in beschriftete Körbe sortieren und erst danach jeden Korb einzeln zusammenzählen.',
              takeaway: 'Group-By = 1. nach Schlüssel in Körbe (`defaultdict(list)`) sortieren, 2. jeden Korb zu einer Kennzahl verdichten.',
              check: {
                type: 'choice',
                q: 'Welche Datenstruktur aus `collections` macht das Group-By-Sammeln nach Kategorie am saubersten?',
                options: ['defaultdict(list)', 'set()', 'tuple()'],
                correct: 0,
                why: '`defaultdict(list)` legt für jede neue Kategorie automatisch eine Liste an, in die du direkt `.append(...)` aufrufst.',
              },
            },
            {
              title: 'Robuste Kennzahlen mit dem Modul statistics',
              text: 'Pythons Standardmodul **`statistics`** bringt die wichtigsten Kennzahlen direkt mit: `statistics.mean(xs)` (arithmetisches Mittel), **`statistics.median(xs)`** (mittlerer Wert, robust gegen Extremwerte) und `statistics.stdev(xs)` (Stichproben-Standardabweichung). Bei gerader Anzahl Elemente nimmt `median([10, 20, 30, 40])` automatisch den Durchschnitt der beiden mittleren Werte (`25.0`).',
              pitfall: 'Berechne Mittelwert und Median nie auf unbereinigten Daten mit `None`-Werten — filtere vorher `[x for x in xs if x is not None]`!',
              takeaway: 'Mittelwert und Median immer gemeinsam betrachten: Große Differenz = Alarmzeichen für schiefe Daten oder Ausreißer.',
              check: {
                type: 'tf',
                statement: 'Für `[2, 4, 6, 8]` liefert `statistics.median([2, 4, 6, 8])` den Wert `5.0`.',
                answer: true,
                why: 'Genau! Bei gerader Elementzahl mittelt der Median die beiden mittleren Werte: `(4 + 6) / 2 = 5.0`.',
              },
            },
            {
              title: 'Ausreißer erkennen & richtig damit umgehen',
              text: 'Ein Ausreißer kann ein **Tipp-/Messfehler** sein (z. B. `999 °C` statt `22 °C`) oder ein **echtes Sonderereignis** (z. B. Black-Friday-Rekordumsatz). Mit der **1,5·IQR-Regel** markierst du verdächtige Werte: Liegt ein Wert unter $Q_1 - 1{,}5 \cdot \text{IQR}$ oder über $Q_3 + 1{,}5 \cdot \text{IQR}$ (mit $\text{IQR} = Q_3 - Q_1$), schlägt deine Analyse Alarm. Lösche Ausreißer niemals blind — prüfe erst die Ursache und dokumentiere deine Entscheidung!',
              analogy: 'Die Ausreißer-Regel ist wie ein Rauchmelder: Er sagt dir, wo du sofort nachschauen musst — nicht, dass du die Küche abreißen sollst.',
              takeaway: 'Fehlwerte (`None`) vor der Berechnung filtern; Ausreißer per Median & IQR erkennen und fachlich prüfen.',
              figure: 0,
              labIndex: 0,
              check: {
                type: 'choice',
                q: 'Bei $Q_1 = 20$ und $Q_3 = 30$ gilt $\\text{IQR} = 10$. Ab welchem Wert nach oben greift die 1,5·IQR-Ausreißer-Grenze?',
                options: ['Über 45 (30 + 1,5 · 10)', 'Über 40 (30 + 10)', 'Über 60 (30 · 2)'],
                correct: 0,
                why: 'Die obere Grenze ist $Q_3 + 1{,}5 \cdot \text{IQR} = 30 + 15 = 45$.',
              },
            },
          ],
          figures: [
            {
              caption: 'Vergleich typischer Aggregations- und Lagekennzahlen in der Python-Datenanalyse.',
              diagram: {
                type: 'compare',
                title: 'Mittelwert (mean) vs. Median',
                columns: [
                  { title: 'Mittelwert (statistics.mean)', items: ['Summe / Anzahl', 'Nutzt jeden einzelnen Wert', 'Sehr empfindlich bei Ausreißern'] },
                  { title: 'Median (statistics.median)', items: ['Mittlerer Wert der sortierten Reihe', 'Robust gegen Extremwerte', 'Ideal bei Gehältern & Lieferzeiten'] },
                ],
              },
            },
          ],
          example: {
            problem: 'Berechne für eine Tabelle `rows` die Umsatzsumme je Kategorie `kat` (fehlende `None`-Beträge ignorieren).',
            steps: [
              '`from collections import defaultdict` laden und `summen = defaultdict(float)` anlegen',
              'Zeilen mit `r["betrag"] is None` überspringen',
              '`summen[r["kat"]] += r["betrag"]` aufaddieren und als normales `dict` zurückgeben',
            ],
            code: 'from collections import defaultdict\n\ndef umsatz_je_kat(rows):\n    summen = defaultdict(float)\n    for r in rows:\n        if r["betrag"] is not None:\n            summen[r["kat"]] += r["betrag"]\n    return dict(summen)',
          },
          program: {
            lang: 'python',
            code: 'import statistics\nroh = [12, 14, None, 13, 15, 95]\nsauber = [x for x in roh if x is not None]\nschnitt = statistics.mean(sauber)\nmitte = statistics.median(sauber)',
            output: 'schnitt -> 29.8, mitte -> 14',
            trace: [
              { line: 2, vars: { roh: '[12, 14, None, 13, 15, 95]' }, note: 'Rohdaten enthalten einen Fehlwert None und Ausreißer 95.' },
              { line: 3, vars: { sauber: '[12, 14, 13, 15, 95]' }, note: 'None wird sauber herausgefiltert.' },
              { line: 4, vars: { schnitt: '29.8' }, note: 'Der Ausreißer 95 zieht den Mittelwert auf 29.8 hoch.' },
              { line: 5, vars: { mitte: '14' }, note: 'Der Median bleibt robust bei 14!' },
            ],
          },
          labs: [
            {
              type: 'dataLab',
              tab: 'outliers',
              columns: ['Tag', 'Antwortzeit (ms)'],
              rows: [
                [1, 18],
                [2, 21],
                [3, 19],
                [4, 22],
                [5, 20],
                [6, 23],
                [7, 94],
              ],
              ask: 'Bewege im Daten-Labor den Extremwert an Tag 7 (94 ms) und beobachte, wie stark sich Mittelwert und Median unterschiedlich verhalten!',
            },
          ],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Group-By-Summe je Kategorie',
              task: 'Schreibe `summe_pro_gruppe(rows)`, wobei jedes Element ein Dict `{"gruppe": ..., "wert": ...}` ist (Fehlwerte `wert is None` überspringen!). Gib ein Dictionary `{gruppe: summe}` zurück.',
              starter: 'from collections import defaultdict\n\ndef summe_pro_gruppe(rows):\n    # Gruppieren & None-Werte ignorieren\n    return {}\n',
              tests: [
                { call: 'summe_pro_gruppe([{"gruppe":"A","wert":10},{"gruppe":"B","wert":5},{"gruppe":"A","wert":15},{"gruppe":"B","wert":None}])', expected: "{'A': 25, 'B': 5}" },
                { call: 'summe_pro_gruppe([])', expected: '{}' },
              ],
              hints: ['Nutze `res = defaultdict(int)` und prüfe `if r["wert"] is not None: res[r["gruppe"]] += r["wert"]`.'],
              solution: 'from collections import defaultdict\n\ndef summe_pro_gruppe(rows):\n    res = defaultdict(int)\n    for r in rows:\n        if r["wert"] is not None:\n            res[r["gruppe"]] += r["wert"]\n    return dict(res)',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Ausreißer oberhalb einer Obergrenze filtern & Median berechnen',
              task: 'Schreibe `bereinigter_median(werte, max_wert)`: Entferne alle `None`-Werte und alle Werte `> max_wert`, und gib dann `statistics.median(...)` zurück (bei leerer bereinigter Liste `0`).',
              starter: 'import statistics\n\ndef bereinigter_median(werte, max_wert):\n    # Filtern und statistics.median nutzen\n    return 0\n',
              tests: [
                { call: 'bereinigter_median([10, 12, None, 14, 999], 100)', expected: '12' },
                { call: 'bereinigter_median([10, 20, 30, 40], 50)', expected: '25.0' },
                { call: 'bereinigter_median([None, 500], 100)', expected: '0' },
              ],
              hints: ['`sauber = [w for w in werte if w is not None and w <= max_wert]` — dann `if not sauber: return 0`, sonst `return statistics.median(sauber)`.'],
              solution: 'import statistics\n\ndef bereinigter_median(werte, max_wert):\n    sauber = [w for w in werte if w is not None and w <= max_wert]\n    if not sauber:\n        return 0\n    return statistics.median(sauber)',
            },
            {
              type: 'calc',
              problem: 'In einer Messreihe liegen $Q_1 = 12$ und $Q_3 = 20$. Welcher Wert ist die obere 1,5·IQR-Grenze ($Q_3 + 1{,}5 \\cdot (Q_3 - Q_1)$)?',
              answer: { type: 'number', value: '32', tolerance: 0 },
              hints: ['Berechne zuerst $\\text{IQR} = 20 - 12 = 8$, dann $20 + 1{,}5 \\cdot 8$.'],
              steps: ['$\\text{IQR} = 20 - 12 = 8$ → $20 + 1{,}5 \\cdot 8 = 20 + 12 = 32$.'],
            },
            {
              type: 'spotError',
              prompt: 'Warum verfälscht dieser Bereinigungscode die Durchschnittstemperatur massiv nach unten?',
              steps: [
                'temps = [21.0, None, 22.5, None, 23.0]',
                'bereinigt = [0.0 if t is None else t for t in temps]',
                'schnitt = sum(bereinigt) / len(bereinigt)',
              ],
              errorIndex: 1,
              fixes: [
                'Fehlwerte (`None`) wurden blind durch `0.0 °C` ersetzt statt herausgefiltert — das zieht den Schnitt auf `13.3 °C` statt `22.2 °C`!',
                '`sum(bereinigt)` funktioniert nicht mit `float`-Werten.',
                'Temperaturen dürfen in Python nicht in Listen stehen.',
              ],
              correctFix: 0,
              hints: ['Ist ein fehlender Messwert wirklich `0.0 °C` kalt?'],
              explain: 'Fehlwerte dürfen nie pauschal durch `0` ersetzt werden; filtere sie heraus (`if t is not None`) oder nutze begründete Imputation.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Maßnahme der passenden Phase einer Datenanalyse-Pipeline zu.',
              groups: ['Bereinigen (Cleaning)', 'Aggregieren (Group-By)', 'Prüfen (Ausreißer/Qualität)'],
              items: [
                { text: 'Fehlwerte (None) und doppelte Zeilen entfernen', group: 0 },
                { text: 'String-Preise wie "12.50" sicher in float umwandeln', group: 0 },
                { text: 'Umsatzsumme und Bestellanzahl je Region berechnen', group: 1 },
                { text: 'Durchschnittliche Antwortzeit pro Wochentag bilden', group: 1 },
                { text: 'Mittelwert mit Median vergleichen und 1,5·IQR prüfen', group: 2 },
                { text: 'Unmögliche Werte wie Alter = -5 oder 999 markieren', group: 2 },
              ],
              hints: ['Cleaning säubert Rohwerte, Group-By fasst pro Gruppe zusammen, Prüfen deckt Ausreißer auf.'],
            },
          ],
        }),
      },
    ],
    test: makeSet('spy-st5-test', now, {
      kind: 'java',
      topic: 'Stufentest: Generatoren, Funktionales Python, Dekoratoren & Datenanalyse',
      intro: 'Zeige deine Sicherheit bei `yield`, `Counter`, Dekoratoren und Daten-Aggregation.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Generator für Quadratzahlen',
          task: 'Schreibe eine Generatorfunktion `quadrate_bis(n)`, die per `yield` die Quadrate `1, 4, 9, ..., n*n` für `1..n` liefert.',
          starter: 'def quadrate_bis(n):\n    if False:\n        yield 0\n',
          tests: [
            { call: 'list(quadrate_bis(4))', expected: '[1, 4, 9, 16]' },
            { call: 'list(quadrate_bis(0))', expected: '[]' },
          ],
          hints: ['`for k in range(1, n + 1): yield k * k`.'],
          solution: 'def quadrate_bis(n):\n    for k in range(1, n + 1):\n        yield k * k',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Häufigstes Element mit Counter',
          task: 'Schreibe `haeufigstes(liste)`, die das häufigste Element in der nicht-leeren `liste` mithilfe von `collections.Counter` zurückgibt.',
          starter: 'from collections import Counter\n\ndef haeufigstes(liste):\n    return None\n',
          tests: [
            { call: 'haeufigstes(["a", "b", "a", "c", "a"])', expected: "'a'" },
            { call: 'haeufigstes([7, 3, 7])', expected: '7' },
          ],
          hints: ['`Counter(liste).most_common(1)[0][0]` liefert direkt das häufigste Element.'],
          solution: 'from collections import Counter\n\ndef haeufigstes(liste):\n    return Counter(liste).most_common(1)[0][0]',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Dekorator für Mindestwert 0 (Clamping)',
          task: 'Schreibe einen Dekorator `nicht_negativ(fn)` (mit `@wraps(fn)`), der das Ergebnis von `fn(*args, **kwargs)` zurückgibt — falls es `< 0` ist, aber `0`.',
          starter: 'from functools import wraps\n\ndef nicht_negativ(fn):\n    return fn\n',
          tests: [
            { call: '(nicht_negativ(lambda a, b: a - b))(3, 10)', expected: '0' },
            { call: '(nicht_negativ(lambda a, b: a - b))(10, 3)', expected: '7' },
          ],
          hints: ['Im `wrapper`: `return max(0, fn(*args, **kwargs))`.'],
          solution: 'from functools import wraps\n\ndef nicht_negativ(fn):\n    @wraps(fn)\n    def wrapper(*args, **kwargs):\n        return max(0, fn(*args, **kwargs))\n    return wrapper',
        },
        {
          type: 'multi',
          prompt: 'Welche Aussagen über Generatoren und Dekoratoren in Python stimmen?',
          options: [
            'Eine Funktion mit yield gibt beim Aufruf ein Generator-Objekt zurück',
            '@functools.wraps(fn) bewahrt Funktionsname und Docstring im Dekorator',
            '@functools.lru_cache speichert Ergebnisse reiner Funktionen im Cache',
            'Ein Generator kann ohne Neuanlage beliebig oft mit sum(g) durchlaufen werden',
          ],
          correct: [0, 1, 2],
          hints: ['Nur Aussage 4 ist falsch: Generatoren sind nach einem Durchlauf erschöpft!'],
        },
        {
          type: 'spotError',
          prompt: 'Finde den Fehler in diesem Wrapper-Aufruf.',
          steps: [
            'def passthrough(fn):',
            '    def wrapper(*args, **kwargs):',
            '        return fn(args, kwargs)',
            '    return wrapper',
          ],
          errorIndex: 2,
          fixes: [
            'Beim Weiterreichen fehlen die Unpacking-Sterne: es muss `return fn(*args, **kwargs)` heißen!',
            '`def wrapper(*args, **kwargs):` ist keine gültige Syntax.',
            '`passthrough` darf keinen Parameter `fn` besitzen.',
          ],
          correctFix: 0,
          hints: ['Wie entpackt man `args` und `kwargs` beim Funktionsaufruf wieder?'],
        },
      ],
    }),
    project: {
      title: 'Abschlussprojekt Stufe 5: Streaming-Log- & Umsatz-Analyzer mit Generator, Counter & Dekorator',
      brief: 'Baue eine speicherschonende Mini-Analyse-Pipeline in reinem Python: Ein Generator parst Roh-Datenzeilen lazy, ein Dekorator zählt Funktionsaufrufe und eine Auswertung liefert Median und Top-Kategorien.',
      steps: [
        'Schreibe einen Dekorator `@zaehle_aufrufe`, der ein Attribut `wrapper.aufrufe` bei jedem Aufruf hochzählt und `@wraps(fn)` nutzt.',
        'Schreibe einen Generator `parse_zeilen(zeilen)`, der Zeilen im Format `"Kategorie;Betrag"` lazy einliest, ungültige/leere Zeilen überspringt und `(kategorie, float(betrag))` per `yield` liefert.',
        'Gruppiere die Beträge mit `defaultdict(list)` und berechne pro Kategorie Summe und `statistics.median`.',
        'Ermittle mit `collections.Counter` die 2 häufigsten Kategorien.',
      ],
      deliverable: 'code',
      starter: `from collections import Counter, defaultdict
from functools import wraps
import statistics

def zaehle_aufrufe(fn):
    # TODO: @wraps(fn), Zähler wrapper.aufrufe += 1
    return fn

def parse_zeilen(zeilen):
    # TODO: Lazy Generator mit yield (kat, betrag)
    if False:
        yield ("", 0.0)

def analysiere(zeilen):
    # TODO: Gruppieren, Median je Kategorie & Top-2-Kategorien berechnen
    return {}
`,
      rubric: [
        { criterion: 'Korrekter Dekorator mit @wraps(fn), *args/**kwargs und Aufrufzähler', points: 3 },
        { criterion: 'Lazy Generator mit yield und robuster Fehlerbehandlung (ValueError)', points: 3 },
        { criterion: 'Saubere Group-By-Aggregation mit defaultdict(list) und statistics.median', points: 2 },
        { criterion: 'Korrekte Häufigkeitsauswertung mit collections.Counter', points: 2 },
      ],
      solution: `from collections import Counter, defaultdict
from functools import wraps
import statistics

def zaehle_aufrufe(fn):
    @wraps(fn)
    def wrapper(*args, **kwargs):
        wrapper.aufrufe += 1
        return fn(*args, **kwargs)
    wrapper.aufrufe = 0
    return wrapper

def parse_zeilen(zeilen):
    for roh in zeilen:
        teile = roh.strip().split(";")
        if len(teile) != 2:
            continue
        kat, betrag_str = teile[0].strip(), teile[1].strip()
        try:
            yield kat, float(betrag_str)
        except ValueError:
            continue

@zaehle_aufrufe
def analysiere(zeilen):
    gruppen = defaultdict(list)
    haeufigkeit = Counter()
    for kat, betrag in parse_zeilen(zeilen):
        gruppen[kat].append(betrag)
        haeufigkeit[kat] += 1
    bericht = {
        kat: {"summe": round(sum(vals), 2), "median": round(statistics.median(vals), 2)}
        for kat, vals in gruppen.items()
    }
    return {"kategorien": bericht, "top2": haeufigkeit.most_common(2)}`,
    },
  };
}

/* ============================================================================
   STAGE 6: TYPE HINTS, TESTING, APIS & SOFTWARE-PRAXIS (spy-st6)
   ============================================================================ */

function buildStage6(now: number): Stage {
  return {
    id: 'spy-st6',
    name: 'Stufe 6: Type Hints, Testing, APIs & Software-Praxis',
    goal: 'Code mit Type Hints und PEP 8 lesbar und wartbar halten, Edge Cases mit pytest systematisch absichern, venv & HTTP-APIs resilient einsetzen und O(n)-Architekturen sauber bauen.',
    sheet: `# Python Stufe 6 – Spickzettel

- **Type Hints (Python 3.10+):** \`def rabatt(preise: list[float], grenze: float = 50.0) -> float:\` · \`str | None\` (oder \`Optional[str]\`) · \`TypedDict\` für strukturierte Dicts · Hinweis: Type Hints werden zur **Laufzeit nicht automatisch erzwungen** — statische Tools wie \`mypy\` / \`pyright\` prüfen sie vorab!
- **PEP 8 Stilregeln:** \`snake_case\` für Variablen & Funktionen, \`CapWords\` für Klassen, \`UPPER_SNAKE\` für Konstanten, 4 Leerzeichen Einrückung, kurze klare Funktionen
- **Testen mit \`pytest\`:** Testdateien \`test_*.py\`, Testfunktionen \`def test_...():\`, **AAA-Muster** (Arrange → Act → Assert) · Randfälle: \`[]\`, \`0\`, negative Zahlen, \`None\`, Groß-/Kleinschreibung · Fließkommazahlen mit \`pytest.approx\` / \`math.isclose\` prüfen!
- **\`venv\` & Pakete:** \`python -m venv .venv\` isoliert Abhängigkeiten pro Projekt · \`requirements.txt\` oder \`pyproject.toml\` fixiert Versionen
- **HTTP-APIs & Resilienz:** Immer \`timeout=5\` setzen, \`resp.raise_for_status()\` (oder Statuscodes 2xx vs 4xx/5xx) prüfen, JSON-Fehler abfangen, Secrets in Umgebungsvariablen (\`os.environ\`), niemals im Code!
- **Performance & Architektur:** Trenne **Eingabe/I/O** von **reiner Geschäftslogik** · Mitgliedschaftsprüfung \`x in mein_set\` ist $O(1)$ statt $O(n)$ in einer Liste (verhindert $O(n^2)$-Fallen!) · String-Aufbau in Schleifen über \`"".join(teile)\``,
    lessons: [
      /* ---------- Lektion 21: Type Hints & lesbarer Code (PEP 8) ---------- */
      {
        id: 'spy-l21',
        title: 'Type Hints (list[int], Optional, TypedDict) & PEP 8',
        goal: 'Funktionen und Datenstrukturen präzise typisieren, die Grenzen von Type Hints zur Laufzeit verstehen und PEP-8-konformen Code schreiben.',
        set: makeSet('spy-l21-set', now, {
          kind: 'java',
          topic: 'Type Hints & Clean Code (PEP 8) in Python',
          intro: 'Je größer ein Projekt wird, desto wertvoller sind klare Schnittstellen: Type Hints dokumentieren Ein- und Ausgaben präzise und fangen Bugs ab, bevor der Code überhaupt läuft.',
          style: 'classic',
          format: 'workshop',
          mission: {
            title: 'Typ-Sicherheit für das Bestellmodul',
            role: 'Python-Reviewer',
            setting: 'Ein gewachsenes Team-Skript hat 15 unkommentierte Funktionen — niemand weiß mehr, ob `preis` ein `int`, ein `float` oder `None` sein kann.',
            goal: 'Moderne Type Hints (`list[int]`, `dict[str, float]`, `Optional`/`| None`, `TypedDict`) und PEP-8-Konventionen sicher einsetzen.',
          },
          glossary: [
            { term: 'Type Hint', def: 'Optionale Typ-Annotation an Parametern, Variablen und Rückgabewerten, z. B. `def f(x: int) -> str:`.' },
            { term: 'Optional[T] / T | None', def: 'Signalisiert explizit, dass ein Wert entweder vom Typ `T` oder `None` sein kann.' },
            { term: 'TypedDict', def: 'Typbeschreibung aus `typing` für Dictionaries mit festen Schlüsseln und Werttypen.' },
          ],
          hook: {
            title: 'Erst tippen: Stürzt Python bei falschem Type Hint ab?',
            text: 'Du schreibst eine typisierte Funktion und rufst sie trotzdem mit Strings auf:\n```python\ndef addiere(a: int, b: int) -> int:\n    return a + b\nerg = addiere("Py", "thon")\n```\nWas passiert zur **Laufzeit** in Python?',
            analogy: 'Type Hints sind wie Verkehrszeichen für den TÜV-Prüfer (`mypy`) und die IDE — Python selbst baut keine physische Schranke auf der Straße.',
            check: {
              type: 'choice',
              q: 'Was passiert beim Ausführen von `addiere("Py", "thon")` in Python?',
              options: [
                'Es liefert `"Python"` — Type Hints werden von Python zur Laufzeit nicht automatisch erzwungen',
                'Python wirft sofort einen TypeError wegen `: int`',
                'Python wandelt die Strings automatisch in Zahlen um',
              ],
              correct: 0,
              why: 'Python ignoriert Type Hints bei der Ausführung! Sie werden von statischen Prüfern wie `mypy`, `pyright` und Editoren ausgewertet.',
            },
          },
          bites: [
            {
              title: 'Moderne Type Hints: list[int], dict[str, float] & Optional',
              text: 'Ab Python 3.9/3.10 schreibst du Container-Typen direkt klein: `werte: list[int]`, `preise: dict[str, float]`, `paar: tuple[str, int]`. Kann eine Funktion „nichts gefunden“ zurückgeben, markierst du das ehrlich mit `Optional[str]` (aus `typing`) oder der modernen Schreibweise **`str | None`**. So warnt dich dein Editor sofort, falls du `.upper()` auf einem möglichen `None` aufrufst!',
              analogy: '`str | None` ist wie ein Warnaufkleber „Vorsicht, Fach kann leer sein!“ — wer darauf zugreift, prüft vorher `if ergebnis is not None:`.',
              takeaway: 'Typisiere immer Parameter und Rückgabewert (`-> ...`); markiere mögliche `None`-Werte explizit mit `T | None` oder `Optional[T]`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie annotierst du eine Funktion, die `werte` (Liste von Ganzzahlen) entgegennimmt und entweder einen Text oder `None` zurückgibt?',
                options: [
                  'def fn(werte: list[int]) -> str | None:',
                  'def fn(werte: [int]) -> str?:',
                  'def fn(list[int] werte) -> None:',
                ],
                correct: 0,
                why: 'In Python stehen Typen hinter dem Doppelpunkt (`werte: list[int]`) und der Rückgabetyp hinter `->` (`str | None` oder `Optional[str]`).',
              },
            },
            {
              title: 'Strukturierte Dictionaries mit TypedDict',
              text: 'Wenn du mit JSON-Daten als Dictionaries arbeitest, verrät `dict[str, object]` kaum etwas über die echten Schlüssel. Mit **`TypedDict`** aus `typing` definierst du exakt, welche Felder erwartet werden: `class Kunde(TypedDict): name: str; alter: int`. Zur Laufzeit bleibt es ein gewöhnliches, leichtgewichtiges Dictionary, aber IDE und `mypy` erkennen Tippfehler wie `kunde["nmae"]` sofort!',
              analogy: '`TypedDict` ist wie ein Formular-Deckblatt auf einem normalen Briefumschlag: Der Umschlag bleibt ein Dict, aber jeder weiß exakt, welche Felder drinstecken.',
              takeaway: '`TypedDict` beschreibt feste Schlüssel-Wert-Strukturen für Dicts; für Objekte mit Methoden lieber `@dataclass`.',
              check: {
                type: 'tf',
                statement: 'Statische Werkzeuge wie `mypy` oder `pyright` prüfen Type Hints vor dem Ausführen, ohne dass der Code laufen muss.',
                answer: true,
                why: 'Genau! Statische Typprüfung findet Schnittstellenfehler und `None`-Fallen schon beim Schreiben.',
              },
            },
            {
              title: 'Lesbarer Code nach PEP 8 (Namens- & Stilkonventionen)',
              text: 'Code wird zehnmal öfter gelesen als geschrieben. Pythons offizieller Styleguide **PEP 8** gibt klare, einheitliche Regeln vor: **`snake_case`** für Variablen, Funktionen und Module (`berechne_mwst`), **`CapWords` (PascalCase)** für Klassen (`KundenKonto`), **`UPPER_SNAKE_CASE`** für Konstanten (`MAX_VERSUCHE = 3`), **4 Leerzeichen** pro Einrückungsebene, `is None` / `is not None` statt `== None`, und klare, sprechende Namen statt kryptischer Ein-Buchstaben-Kürzel.',
              pitfall: 'Prüfe auf `None` niemals mit `if x == None:`, sondern immer mit Identität: `if x is None:`!',
              takeaway: '`snake_case` (Funktionen/Variablen), `CapWords` (Klassen), `UPPER_SNAKE` (Konstanten), `is None` für `None`-Checks.',
              check: {
                type: 'choice',
                q: 'Welche Benennung entspricht exakt PEP 8?',
                options: [
                  'Klasse `BestellPosten`, Funktion `berechne_summe`, Konstante `MWST_SATZ`',
                  'Klasse `bestell_posten`, Funktion `BerechneSumme`, Konstante `mwstSatz`',
                  'Klasse `BESTELL_POSTEN`, Funktion `berechneSumme`, Konstante `Mwst_Satz`',
                ],
                correct: 0,
                why: 'PEP 8 nutzt CapWords für Klassen, snake_case für Funktionen/Variablen und UPPER_SNAKE_CASE für Konstanten.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die wichtigsten Type Hints und PEP-8-Namensregeln in Python auf einen Blick.',
              diagram: {
                type: 'table',
                title: 'Type Hints & PEP 8 Kurzreferenz',
                headers: ['Konstrukt', 'Python-Schreibweise', 'Beispiel'],
                rows: [
                  ['Liste / Dict', 'list[int], dict[str, float]', 'preise: dict[str, float]'],
                  ['Optional / Union', 'T | None oder Optional[T]', 'def finde(k: str) -> int | None:'],
                  ['TypedDict', 'class User(TypedDict): ...', 'name: str; aktiv: bool'],
                  ['PEP 8 Namen', 'snake_case / CapWords / UPPER', 'calc_tax / OrderItem / MAX_RETRY'],
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe eine typisierte Funktion `finde_preis(katalog, name)`, die einen Preis als `float` oder `None` zurückgibt.',
            steps: [
              'Parameter typisieren: `katalog: dict[str, float]`, `name: str`',
              'Rückgabetyp `-> Optional[float]` (oder `float | None`) angeben',
              'Sicher mit `katalog.get(name)` nachschlagen (liefert `None` bei fehlendem Key)',
            ],
            code: 'from typing import Optional\n\ndef finde_preis(katalog: dict[str, float], name: str) -> Optional[float]:\n    return katalog.get(name)',
          },
          program: {
            lang: 'python',
            code: 'from typing import TypedDict\nclass Artikel(TypedDict):\n    name: str\n    preis: float\ndef gesamt(items: list[Artikel]) -> float:\n    return sum(i["preis"] for i in items)\nerg = gesamt([{"name": "Tee", "preis": 4.5}])',
            output: 'erg -> 4.5',
            trace: [
              { line: 2, vars: { Artikel: 'TypedDict(name: str, preis: float)' }, note: 'Beschreibt die erwarteten Schlüssel der Dicts.' },
              { line: 5, vars: { gesamt: 'Funktion (list[Artikel]) -> float' }, note: 'Klare typisierte Signatur.' },
              { line: 7, vars: { erg: '4.5' }, note: 'Zur Laufzeit verhält sich das Dict völlig normal → 4.5.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Typisierte Suchfunktion mit Optional',
              task: 'Schreibe eine typisierte Funktion `erster_treffer(werte: list[int], grenze: int) -> Optional[int]`, die den ersten Wert `>= grenze` zurückgibt oder `None`, falls keiner passt.',
              starter: 'from typing import Optional\n\ndef erster_treffer(werte: list[int], grenze: int) -> Optional[int]:\n    # Ersten Wert >= grenze zurückgeben, sonst None\n    return None\n',
              tests: [
                { call: 'erster_treffer([2, 8, 12], 7)', expected: '8' },
                { call: 'erster_treffer([1, 2, 3], 10)', expected: 'None' },
                { call: 'erster_treffer([], 0)', expected: 'None' },
              ],
              hints: ['Iteriere mit `for w in werte: if w >= grenze: return w` und am Ende `return None`.'],
              solution: 'from typing import Optional\n\ndef erster_treffer(werte: list[int], grenze: int) -> Optional[int]:\n    for w in werte:\n        if w >= grenze:\n            return w\n    return None',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'TypedDict-Auswertung',
              task: 'Definiere `class Messung(TypedDict)` mit `ort: str` und `wert: float`, und schreibe `mittelwert_ort(daten: list[Messung], ort: str) -> float`, die den Durchschnitt aller Messungen für `ort` zurückgibt (oder `0.0`, wenn keine vorhanden).',
              starter: 'from typing import TypedDict\n\nclass Messung(TypedDict):\n    ort: str\n    wert: float\n\ndef mittelwert_ort(daten: list[Messung], ort: str) -> float:\n    return 0.0\n',
              tests: [
                { call: 'mittelwert_ort([{"ort": "Bern", "wert": 10.0}, {"ort": "Basel", "wert": 30.0}, {"ort": "Bern", "wert": 20.0}], "Bern")', expected: '15.0' },
                { call: 'mittelwert_ort([], "Bern")', expected: '0.0' },
              ],
              hints: ['Filtere `treffer = [m["wert"] for m in daten if m["ort"] == ort]` und prüfe `if not treffer: return 0.0`.'],
              solution: 'from typing import TypedDict\n\nclass Messung(TypedDict):\n    ort: str\n    wert: float\n\ndef mittelwert_ort(daten: list[Messung], ort: str) -> float:\n    treffer = [m["wert"] for m in daten if m["ort"] == ort]\n    if not treffer:\n        return 0.0\n    return sum(treffer) / len(treffer)',
            },
            {
              type: 'classify',
              prompt: 'Ordne jeden Bezeichner der richtigen PEP-8-Kategorie zu.',
              groups: ['Variable / Funktion (snake_case)', 'Klasse (CapWords)', 'Konstante (UPPER_SNAKE)'],
              items: [
                { text: 'berechne_rabatt', group: 0 },
                { text: 'kunden_liste', group: 0 },
                { text: 'DatenVerbindung', group: 1 },
                { text: 'BestellPosten', group: 1 },
                { text: 'DEFAULT_TIMEOUT', group: 2 },
                { text: 'MAX_RETRIES', group: 2 },
              ],
              hints: ['Klein mit Unterstrich = Funktion/Variable; Großbuchstaben je Wort = Klasse; ALL_CAPS = Konstante.'],
            },
            {
              type: 'spotError',
              prompt: 'Welche Aussage über diesen typisierten Code enthält einen verbreiteten Irrtum?',
              steps: [
                'def rabatt(preis: float) -> float:',
                '    return preis * 0.9',
                '# Entwickler-Annahme: Python verhindert rabatt("abc") automatisch schon wegen ": float"',
                'ergebnis = rabatt(100.0)',
              ],
              errorIndex: 2,
              fixes: [
                'Python prüft Type Hints nicht zur Laufzeit — `rabatt("abc")` wirft erst beim `* 0.9` einen `TypeError`; echte Vorab-Prüfung leistet ein Tool wie `mypy`.',
                'Rückgabetyp `-> float` ist in Python 3 unzulässig.',
                '`0.9` muss als `float(0.9)` geschrieben werden.',
              ],
              correctFix: 0,
              hints: ['Wann genau werden Type Hints ausgewertet — zur Laufzeit oder statisch vorab?'],
              explain: 'Type Hints sind Dokumentation und Futter für statische Prüfer (`mypy`/`pyright`), keine Laufzeit-Validierung.',
            },
            {
              type: 'cloze',
              prompt: 'Vervollständige die Typ-Annotation und den PEP-8-konformen None-Check.',
              text: 'def hole_name(daten: dict[str, str], key: str) -> str | {{1}}:\n    wert = daten.get(key)\n    if wert {{2}} None:\n        return None\n    return wert.strip()',
              gaps: [['None'], ['is']],
              distractors: ['null', '=='],
              hints: ['Mögliches Fehlen: `str | None`. PEP 8 vergleicht mit `None` per `is`.'],
            },
          ],
        }),
      },

      /* ---------- Lektion 22: Automatisiertes Testen (pytest, assert & Edge Cases) ---------- */
      {
        id: 'spy-l22',
        title: 'Automatisiertes Testen (pytest, assert & Edge Cases)',
        goal: 'Funktionen systematisch mit pytest und assert nach dem AAA-Muster absichern, Randfälle gezielt testen und Bugs per Gegenbeispiel aufspüren.',
        set: makeSet('spy-l22-set', now, {
          kind: 'java',
          topic: 'Automatisiertes Testen mit pytest, assert & Edge Cases',
          intro: 'Manuelles Ausprobieren mit `print()` vergisst garantiert den einen Randfall am Freitagabend — automatisierte Tests laufen in Millisekunden nach jeder Änderung.',
          style: 'classic',
          format: 'detective',
          mission: {
            title: 'Bug-Jagd & Test-Suite vor dem Release',
            role: 'QA- & Python-Engineer',
            setting: 'Eine Rabatt- und Durchschnitts-Funktion scheint auf normalen Beispielen tadellos zu laufen — bis Kunden mit leeren Warenkörben, Grenzwerten und Rundungsfehlern auftauchen.',
            goal: 'AAA-Tests, Randfälle (`0`, `[]`, Grenzwerte, Fließkomma-Toleranz) und Gegenbeispiele treffsicher beherrschen.',
          },
          glossary: [
            { term: 'pytest', def: 'Das Standard-Testframework in Python: entdeckt automatisch `test_*.py`-Dateien und prüft normale `assert`-Ausdrücke mit klarer Fehleranzeige.' },
            { term: 'AAA-Muster', def: 'Teststruktur in 3 Schritten: **Arrange** (Daten vorbereiten) → **Act** (Funktion aufrufen) → **Assert** (Ergebnis prüfen).' },
            { term: 'Edge Case (Randfall)', def: 'Grenz- oder Extrem-Eingabe wie `0`, `""`, `[]`, `None`, negative Zahlen oder exakte Schwellenwerte (`== grenze`).' },
          ],
          hook: {
            title: 'Erst tippen: Was ergibt 0.1 + 0.2 == 0.3 in Python?',
            text: 'Ein Test prüft eine Preis-Summe mit `assert 0.1 + 0.2 == 0.3`:\n```python\nerg = (0.1 + 0.2 == 0.3)\n```\nIst `erg` wahr (`True`) oder falsch (`False`)?',
            analogy: 'So wie $1/3$ im Zehnersystem nie exakt endet (`0.3333...`), endet `0.1` im Binärsystem des Computers nicht exakt.',
            check: {
              type: 'choice',
              q: 'Was liefert `0.1 + 0.2 == 0.3` in Python?',
              options: ['False', 'True', 'ValueError'],
              correct: 0,
              why: 'Im binären IEEE-754-Format ist `0.1 + 0.2 == 0.30000000000000004`! Deshalb testet man Floats immer mit `math.isclose(...)` oder `pytest.approx(...)`.',
            },
          },
          bites: [
            {
              title: 'assert & das AAA-Muster in pytest',
              text: 'In `pytest` reicht eine ganz normale Funktion, deren Name mit `test_` beginnt: `def test_rabatt_standard():`. Du gliederst sie klar nach **AAA**: 1. **Arrange** (Eingaben herrichten), 2. **Act** (Funktion aufrufen), 3. **Assert** (Ergebnis mit `assert erg == 90` prüfen). Schlägt ein `assert` fehl, zeigt `pytest` automatisch beide Seiten an — und mit `pytest.raises(ValueError):` prüfst du sogar, ob ungültige Eingaben zuverlässig die richtige Exception werfen!',
              analogy: 'Wie eine Checkliste vor dem Flugzeugstart: Jede Prüfung hat einen klaren Aufbau und meldet sofort, welche genaue Schraube locker ist.',
              takeaway: 'Ein guter Unit-Test folgt Arrange → Act → Assert, testet eine klare Eigenschaft und läuft isoliert & deterministisch.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wie prüfst du in `pytest`, dass ein Funktionsaufruf wie erwartet einen `ValueError` auslöst?',
                options: [
                  'Mit `with pytest.raises(ValueError): ...`',
                  'Mit `assert erg == ValueError`',
                  'Mit `try: ... except: pass` ohne Assertion',
                ],
                correct: 0,
                why: '`pytest.raises(ValueError)` besteht den Test genau dann, wenn der erwartete Fehlertyp im Block auch wirklich geworfen wird.',
              },
            },
            {
              title: 'Edge Cases & Off-by-one-Grenzen gezielt testen',
              text: 'Der „Happy Path“ (`[10, 20, 30]`) deckt kaum echte Bugs auf. Die meisten Fehler verstecken sich an **Rändern (Edge Cases)**: leere Container (`[]`, `""`, `{}`), einzelne Elemente (`[42]`), `0` und negative Zahlen, Duplikate und **exakte Schwellenwerte** (`>=` vs `>` — sogenannte **Off-by-one**-Bugs). Prüfe bei jeder Grenze immer drei Punkte: direkt darunter, exakt darauf und direkt darüber!',
              analogy: 'Eine Brücke testet man nicht nur mit einem einzelnen Fahrrad in der Mitte, sondern besonders an der Belastungsgrenze und an beiden Brückenköpfen.',
              takeaway: 'Teste immer Happy Path + Leer/Null + exakte Schwellenwerte (`grenze - 1`, `grenze`, `grenze + 1`).',
              check: {
                type: 'tf',
                statement: 'Um einen `>=`-vs-`>`-Fehler bei einer Grenze von `18` aufzudecken, ist genau der Testfall `alter = 18` entscheidend.',
                answer: true,
                why: 'Genau! Bei `17` und `19` liefern `>= 18` und `> 18` dasselbe Ergebnis — nur direkt an der Grenze `18` unterscheiden sie sich!',
              },
            },
            {
              title: 'Fließkomma-Tests & Regressionstests beim Debugging',
              text: 'Vergleiche Kommazahlen (`float`) in Tests niemals per `==`, sondern per **`math.isclose(a, b, rel_tol=1e-9)`** (Standardbibliothek) oder **`assert erg == pytest.approx(0.3)`**. Und die mächtigste Debugging-Gewohnheit: Sobald du im echten Betrieb einen Bug findest, schreibe **zuerst** einen automatischen Test, der genau diesen Bug rot fehlschlagen lässt — behebe den Bug danach, sodass er grün wird und **nie wieder** zurückkehren kann (**Regressionstest**)!',
              pitfall: 'Verwende `assert` niemals für Sicherheits- oder Nutzereingabe-Prüfungen im Produktivcode (`python -O` schaltet `assert` komplett ab!) — im Produktivcode gehört `if ...: raise ValueError(...)`.',
              takeaway: 'Floats mit `math.isclose`/`pytest.approx` testen; jeder gefixte Bug bekommt einen bleibenden Regressionstest.',
              check: {
                type: 'choice',
                q: 'Warum solltest du für einen gefundenen Produktions-Bug einen Regressionstest schreiben?',
                options: [
                  'Damit der Test den Bug reproduziert und künftig automatisch warnt, falls derselbe Fehler später wieder eingebaut wird',
                  'Weil Python sonst keine Dateien mehr speichern kann',
                  'Weil `pytest` nur fehlgeschlagene Tests zählen darf',
                ],
                correct: 0,
                why: 'Ein Regressionstest friert den Fix dauerhaft ein und schützt vor Rückfällen bei späteren Umbauten.',
              },
            },
          ],
          figures: [
            {
              caption: 'Aufbau eines sauberen Unit-Tests (AAA) und die wichtigsten Edge-Case-Kategorien.',
              diagram: {
                type: 'flow',
                title: 'AAA-Testmuster & Edge-Case-Check',
                steps: [
                  'Arrange: Eingaben & Randfälle vorbereiten',
                  'Act: Ziel-Funktion genau einmal aufrufen',
                  'Assert: Ergebnis (oder Exception / isclose) prüfen',
                  'Regression: Jeder gefundene Bug wird neuer Test',
                ],
              },
            },
          ],
          example: {
            problem: 'Schreibe eine Hilfsfunktion `teste_funktion()`, die per `assert` und `math.isclose` einen Rabatt-Rechner inklusive Randfällen verifiziert.',
            steps: [
              'Normalfall (`100 -> 90.0`) mit `math.isclose` prüfen',
              'Randfall `0 -> 0.0` prüfen',
              'Fehlerfall negativer Preis per `try ... except ValueError` sicherstellen',
            ],
            code: 'import math\n\ndef rabatt(preis, satz=0.1):\n    if preis < 0:\n        raise ValueError("Negativer Preis")\n    return preis * (1 - satz)\n\nassert math.isclose(rabatt(100), 90.0)\nassert math.isclose(rabatt(0), 0.0)',
          },
          program: {
            lang: 'python',
            code: 'import math\ndef netto(brutto, mwst=0.2):\n    if brutto < 0: raise ValueError("negativ")\n    return brutto / (1 + mwst)\nerg = netto(120)\nok = math.isclose(erg, 100.0)',
            output: 'erg -> 100.0, ok -> True',
            trace: [
              { line: 5, vars: { brutto: '120', mwst: '0.2' }, note: 'Act: netto(120) wird aufgerufen.' },
              { line: 3, vars: { brutto: '120' }, note: '120 < 0 ist False → kein ValueError.' },
              { line: 4, vars: { erg: '100.0' }, note: '120 / 1.2 ergibt 100.0.' },
              { line: 6, vars: { ok: 'True' }, note: 'math.isclose bestätigt sicherheitshalber mit Toleranz → True.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'breakCode',
              lang: 'python',
              prompt: 'Bug-Jäger (Edge Case): `versandfrei(betrag)` soll ab genau `50` CHF (inklusive!) `True` liefern. Finde eine Eingabe für `betrag`, bei der der fehlerhafte Code das falsche Ergebnis liefert!',
              buggyCode: 'def versandfrei(betrag):\n    return betrag > 50',
              solutionCode: 'def versandfrei(betrag):\n    return betrag >= 50',
              callTemplate: 'versandfrei({{input}})',
              inputHint: 'Gib eine Zahl ein (z. B. direkt an der Schwelle).',
              exampleInput: '50',
              hints: ['Prüfe den genauen Schwellenwert: Was liefert `betrag > 50` vs. `betrag >= 50` an der Grenze?'],
              explain: 'Klassischer Off-by-one-Bug: Bei `betrag = 50` liefert `50 > 50` fälschlich `False` statt `True`.',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Robuste Funktion mit Edge-Case-Schutz schreiben',
              task: 'Schreibe `klemme(wert, lo, hi)`: Falls `lo > hi`, wirf einen `ValueError`. Sonst begrenze `wert` auf den Bereich `[lo, hi]` (also `lo`, wenn `wert < lo`; `hi`, wenn `wert > hi`; sonst `wert`).',
              starter: 'def klemme(wert, lo, hi):\n    # Prüfe lo > hi und begrenze wert auf [lo, hi]\n    return wert\n',
              tests: [
                { call: 'klemme(5, 0, 10)', expected: '5' },
                { call: 'klemme(-3, 0, 10)', expected: '0' },
                { call: 'klemme(15, 0, 10)', expected: '10' },
                { call: 'klemme(10, 10, 10)', expected: '10' },
              ],
              hints: ['Prüfe zuerst `if lo > hi: raise ValueError("lo > hi")` und gib dann `max(lo, min(hi, wert))` zurück.'],
              solution: 'def klemme(wert, lo, hi):\n    if lo > hi:\n        raise ValueError("lo darf nicht größer als hi sein")\n    return max(lo, min(hi, wert))',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Fließkomma-Vergleich mit math.isclose',
              task: 'Schreibe `sind_gleich(a, b)`, die prüft, ob zwei Kommazahlen mit `math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)` als gleich gelten.',
              starter: 'import math\n\ndef sind_gleich(a, b):\n    return False\n',
              tests: [
                { call: 'sind_gleich(0.1 + 0.2, 0.3)', expected: 'True' },
                { call: 'sind_gleich(0.1 + 0.2, 0.31)', expected: 'False' },
              ],
              hints: ['Nutze direkt `return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)`.'],
              solution: 'import math\n\ndef sind_gleich(a, b):\n    return math.isclose(a, b, rel_tol=1e-9, abs_tol=1e-9)',
            },
            {
              type: 'order',
              prompt: 'Bringe die Schritte des AAA-Testmusters + Regressionstests in die richtige Reihenfolge.',
              items: [
                'Arrange: Testdaten und Randfälle (z. B. leere Liste) anlegen',
                'Act: Die zu prüfende Funktion mit den Testdaten aufrufen',
                'Assert: Rückgabewert (oder erwartete Exception) mit assert / pytest.raises prüfen',
                'Fix & Wiederholung: Bei rotem Test den Bug beheben und die Test-Suite erneut grün laufen lassen',
              ],
              hints: ['Arrange → Act → Assert → bei Fehlschlag beheben und erneut testen.'],
            },
            {
              type: 'spotError',
              prompt: 'Warum ist dieser `assert`-Einsatz im Produktivcode für eine Bank-Überweisung gefährlich?',
              steps: [
                'def ueberweisen(betrag, kontostand):',
                '    assert betrag > 0 and betrag <= kontostand',
                '    return kontostand - betrag',
              ],
              errorIndex: 1,
              fixes: [
                '`assert` wird beim Start mit `python -O` komplett deaktiviert — für echte Validierung gehört hier `if ...: raise ValueError(...)` hin!',
                'In Python darf `assert` kein `and` enthalten.',
                '`kontostand - betrag` wirft immer einen Fehler.',
              ],
              correctFix: 0,
              hints: ['Wofür ist `assert` gedacht (Tests / Entwickler-Invarianten) vs. echte Nutzereingabe-Prüfung?'],
              explain: '`assert` ist für Tests und interne Zusicherungen gedacht, nie für Geschäftsregeln oder Sicherheitschecks im Produktivcode.',
            },
          ],
        }),
      },

      /* ---------- Lektion 23: venv, Pakete, HTTP-APIs & Fehler-Resilienz ---------- */
      {
        id: 'spy-l23',
        title: 'Virtuelle Umgebungen (venv), Pakete, HTTP-APIs & Resilienz',
        goal: 'Projekte mit venv und requirements.txt sauber isolieren, HTTP-APIs mit Timeout und Statusprüfung ansprechen und API-Antworten fehlertolerant verarbeiten.',
        set: makeSet('spy-l23-set', now, {
          kind: 'java',
          topic: 'venv, Paketverwaltung, HTTP-APIs & Fehler-Resilienz',
          intro: 'Sobald dein Python-Projekt externe Pakete nutzt und Daten aus dem Web lädt, entscheiden saubere Umgebungen, Timeouts und Fehler-Resilienz über professionelle Software.',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Wetter- & Wechselkurs-Client absichern',
            role: 'Backend-Developer',
            setting: 'Ein Skript hängt sich alle paar Tage komplett auf, weil eine externe HTTP-API langsam antwortet oder unerwartete 503-Antworten sendet — und auf dem Rechner der Kollegin fehlen Pakete.',
            goal: '`venv`, `requirements.txt`, HTTP-Statuscodes, Timeouts, Secrets-Hygiene und defensives JSON-Parsing meistern.',
          },
          glossary: [
            { term: 'venv (Virtual Environment)', def: 'Isolierte Python-Umgebung pro Projekt (`python -m venv .venv`), damit sich Paketversionen verschiedener Projekte nie in die Quere kommen.' },
            { term: 'HTTP-Statuscode', def: 'Dreistellige Antwortnummer eines Servers: `2xx` = Erfolg (`200 OK`), `4xx` = Client-Fehler (`404`, `429`), `5xx` = Server-Fehler (`500`, `503`).' },
            { term: 'Timeout', def: 'Maximale Wartezeit in Sekunden (`timeout=5`), nach der ein hängender Netzwerk-Aufruf kontrolliert abbricht.' },
          ],
          hook: {
            title: 'Erst tippen: Was passiert bei requests.get(url) ohne timeout?',
            text: 'Ein Entwickler schreibt in einem Produktiv-Skript:\n```python\nresp = requests.get("https://api.beispiel.ch/kurs")\n```\nDer Zielserver nimmt die Verbindung an, schickt aber wegen einer Störung **nie** eine Antwort. Was passiert?',
            analogy: 'Wie ein Telefonat ohne Auflegen: Wenn niemand mehr spricht, hältst du den Hörer stundenlang ans Ohr.',
            check: {
              type: 'choice',
              q: 'Was ist das Risiko von `requests.get(url)` ohne `timeout=...`-Parameter?',
              options: [
                'Der Aufruf kann unbegrenzt lange hängen bleiben und das ganze Programm blockieren',
                'Python bricht automatisch nach exakt 0,1 Sekunden ab',
                'Der Server liefert automatisch Status 200 zurück',
              ],
              correct: 0,
              why: 'Ohne `timeout` wartet `requests` standardmäßig endlos! Setze im Produktivcode **immer** ein konkretes `timeout=5` (oder `(3, 10)`).',
            },
          },
          bites: [
            {
              title: 'Projekt-Isolation mit venv & requirements.txt',
              text: 'Installierst du alle Pakete global in dein System-Python, bricht Projekt A, sobald Projekt B eine neuere Version desselben Pakets braucht („Dependency Hell“). Deshalb legst du je Projekt eine **virtuelle Umgebung** an: **`python -m venv .venv`**, aktivierst sie und installierst Pakete lokal per `pip install requests`. Mit **`pip freeze > requirements.txt`** (oder `pyproject.toml`) hältst du alle Versionen fest, damit jeder im Team exakt dieselbe Umgebung reproduzieren kann. Der Ordner `.venv/` gehört in `.gitignore`!',
              analogy: 'Wie getrennte Werkzeugkästen für Fahrrad und Computer: Jedes Projekt hat exakt die passenden Schraubenzieher, ohne dass sich etwas vermischt.',
              takeaway: 'Pro Projekt eine `.venv`, Versionen in `requirements.txt` / `pyproject.toml` festhalten, `.venv/` niemals ins Git-Repo committen.',
              check: {
                type: 'choice',
                q: 'Warum gehört der Ordner `.venv/` in die `.gitignore`-Datei?',
                options: [
                  'Weil er riesig und plattformspezifisch ist — stattdessen teilt man `requirements.txt` bzw. `pyproject.toml`, woraus jeder lokal neu installiert',
                  'Weil Git keine Python-Dateien speichern darf',
                  'Weil `.venv/` automatisch nach jedem Neustart gelöscht wird',
                ],
                correct: 0,
                why: 'Eine `.venv` enthält tausende binäre/betriebssystemabhängige Dateien; reproduzierbar geteilt wird nur die Paketliste (`requirements.txt` / `pyproject.toml`).',
              },
            },
            {
              title: 'HTTP-APIs, Statuscodes & sichere Secrets',
              text: 'Beim Abruf einer JSON-API (`resp = requests.get(url, timeout=5)`) prüfst du immer zuerst den **Statuscode**: **`200–299`** bedeutet Erfolg, **`400–499`** ein Client-Problem (z. B. `401` Unauthorized, `404` Not Found, `429` Rate Limit), **`500–599`** ein Server-Ausfall (`503` Service Unavailable). Mit `resp.raise_for_status()` löst Python bei 4xx/5xx sofort eine gezielte `HTTPError`-Exception aus. Und ganz wichtig: **API-Keys** gehören niemals hart in den Quellcode, sondern in Umgebungsvariablen (`os.environ["API_KEY"]`)!',
              pitfall: 'Einen API-Key direkt in `api_key = "sk-1234..."` ins Git-Repository zu pushen ist eines der häufigsten Sicherheitslecks überhaupt!',
              takeaway: 'Immer `timeout=...`, `raise_for_status()` prüfen, und API-Keys über `os.environ` statt im Code laden.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Welcher HTTP-Statuscode-Bereich signalisiert ein temporäres Server-Problem (z. B. Überlastung / `503`), bei dem ein kurzer Retry sinnvoll sein kann?',
                options: ['5xx (z. B. 500, 502, 503)', '2xx (z. B. 200, 201)', '404 (Not Found)'],
                correct: 0,
                why: '`5xx`-Fehler liegen auf Serverseite und sind oft vorübergehend (anders als `404` oder `401`, wo Wiederholen nichts ändert).',
              },
            },
            {
              title: 'Fehler-Resilienz: Defensives JSON-Parsing & Backoff',
              text: 'Externe APIs ändern Felder, liefern manchmal `null` oder verschlucken sich kurzzeitig. Ein resilienter Client (1) fängt gezielt Netzwerk-/Timeout-/JSON-Fehler ab, (2) liest verschachtelte Felder defensiv über `.get(...)` statt blindem `data["rates"]["CHF"]`, und (3) wiederholt nur **vorübergehende** Fehler (`429`, `502`, `503`, Timeout) mit steigender Pause (**Exponential Backoff**: 1 s → 2 s → 4 s) und fester Maximalzahl an Versuchen (`max_retries = 3`).',
              analogy: 'Wenn ein Laden kurz überfüllt ist (`503`), wartest du erst 1 Minute, dann 2 Minuten — statt 100-mal pro Sekunde gegen die Tür zu hämmern.',
              takeaway: 'Resilienz = Timeout + gezielter Retry nur bei 429/5xx + defensives `.get()` + sauberer Fallback.',
              check: {
                type: 'tf',
                statement: 'Bei einem `401 Unauthorized` (ungültiger API-Key) lohnt sich ein sofortiger 5-facher automatischer Retry.',
                answer: false,
                why: 'Falsch! Ein falscher Schlüssel wird durch Wiederholen nicht gültig — Retries sind nur für vorübergehende Fehler (`429`, `5xx`, Timeouts) sinnvoll.',
              },
            },
          ],
          figures: [
            {
              caption: 'Die vier Schutzschichten eines resilienten HTTP-API-Aufrufs in Python.',
              diagram: apiResilienceDiagram,
            },
          ],
          example: {
            problem: 'Entscheide anhand eines HTTP-Statuscodes, ob eine Anfrage erfolgreich (`"ok"`), wiederholbar (`"retry"`) oder endgültig fehlgeschlagen (`"fail"`) ist.',
            steps: [
              'Status `200 <= status < 300` → `"ok"`',
              'Vorübergehende Fehler `status in {429, 500, 502, 503, 504}` → `"retry"`',
              'Alle übrigen Statuscodes (z. B. `400`, `401`, `404`) → `"fail"`',
            ],
            code: 'def klassifiziere_status(status: int) -> str:\n    if 200 <= status < 300:\n        return "ok"\n    if status in {429, 500, 502, 503, 504}:\n        return "retry"\n    return "fail"',
          },
          program: {
            lang: 'python',
            code: 'import json\ndef parse_kurs(status, body, waehrung):\n    if not (200 <= status < 300): return None\n    try: daten = json.loads(body)\n    except json.JSONDecodeError: return None\n    return daten.get("rates", {}).get(waehrung)\nerg = parse_kurs(200, \'{"rates": {"CHF": 0.96}}\', "CHF")',
            output: 'erg -> 0.96',
            trace: [
              { line: 7, vars: { status: '200', waehrung: '"CHF"' }, note: 'Simulierte erfolgreiche API-Antwort.' },
              { line: 3, vars: { status: '200' }, note: '200 liegt in 200..299 → weiter zum JSON-Parsing.' },
              { line: 4, vars: { daten: '{"rates": {"CHF": 0.96}}' }, note: 'JSON sicher geparst.' },
              { line: 6, vars: { erg: '0.96' }, note: 'Defensives .get().get() liefert sicher 0.96 ohne KeyError.' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'Defensiver API-Antwort-Parser',
              task: 'Schreibe `extrahiere_temp(status, json_body)`: Ist `status` nicht zwischen `200` und `299`, gib `None` zurück. Parst sonst `json_body` per `json.loads` (bei `JSONDecodeError` → `None`) und liefert `daten.get("wetter", {}).get("temp")` zurück.',
              starter: 'import json\n\ndef extrahiere_temp(status, json_body):\n    # Status prüfen, JSON sicher parsen, defensiv mit .get() lesen\n    return None\n',
              tests: [
                { call: 'extrahiere_temp(200, \'{"wetter": {"temp": 21.5}}\')', expected: '21.5' },
                { call: 'extrahiere_temp(503, \'{"wetter": {"temp": 21.5}}\')', expected: 'None' },
                { call: 'extrahiere_temp(200, "{kaputt")', expected: 'None' },
                { call: 'extrahiere_temp(200, \'{"wetter": {}}\')', expected: 'None' },
              ],
              hints: ['Prüfe `if not (200 <= status < 300): return None`, dann `try: daten = json.loads(json_body)` und `daten.get("wetter", {}).get("temp")`.'],
              solution: 'import json\n\ndef extrahiere_temp(status, json_body):\n    if not (200 <= status < 300):\n        return None\n    try:\n        daten = json.loads(json_body)\n    except json.JSONDecodeError:\n        return None\n    if not isinstance(daten, dict):\n        return None\n    wetter = daten.get("wetter")\n    return wetter.get("temp") if isinstance(wetter, dict) else None',
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Exponential-Backoff-Wartezeiten berechnen',
              task: 'Schreibe `backoff_pausen(versuche, basis=1.0)`, die für `versuche` Wiederholungen die exponentiellen Pausen `[basis * (2 ** i) for i in range(versuche)]` zurückgibt.',
              starter: 'def backoff_pausen(versuche, basis=1.0):\n    return []\n',
              tests: [
                { call: 'backoff_pausen(4, 0.5)', expected: '[0.5, 1.0, 2.0, 4.0]' },
                { call: 'backoff_pausen(3)', expected: '[1.0, 2.0, 4.0]' },
                { call: 'backoff_pausen(0)', expected: '[]' },
              ],
              hints: ['Nutze `[basis * (2 ** i) for i in range(versuche)]`.'],
              solution: 'def backoff_pausen(versuche, basis=1.0):\n    return [basis * (2 ** i) for i in range(versuche)]',
            },
            makeLabelTask(
              'Ordne die 4 Stationen eines robusten HTTP-API-Aufrufs in der Grafik richtig zu.',
              apiResilienceDiagram,
              [0, 1, 2, 3],
              ['Erst Timeout-Request, dann Statuscode prüfen, dann JSON validieren, schließlich Fehler/Fallback sauber behandeln.'],
              'Jede dieser vier Schichten verhindert eine typische Ausfallursache bei externen APIs.',
            ),
            {
              type: 'classify',
              prompt: 'Ordne jeden HTTP-Statuscode der richtigen Reaktionsstrategie zu.',
              groups: ['Erfolg (verarbeiten)', 'Retry mit Backoff', 'Sofort abbrechen / fixen'],
              items: [
                { text: '200 OK', group: 0 },
                { text: '201 Created', group: 0 },
                { text: '429 Too Many Requests', group: 1 },
                { text: '503 Service Unavailable', group: 1 },
                { text: '401 Unauthorized (falscher API-Key)', group: 2 },
                { text: '404 Not Found (falsche URL)', group: 2 },
              ],
              hints: ['`2xx` = Erfolg; `429` & `5xx` = vorübergehend (Retry); `401`/`404` = Client-Fehler (sofort beheben).'],
            },
            {
              type: 'spotError',
              prompt: 'Finde die größte Sicherheits- und Stabilitätslücke in diesem API-Client.',
              steps: [
                'import requests',
                'API_KEY = "sk-live-987654321-geheim"',
                'resp = requests.get("https://api.example.com/data", headers={"Authorization": API_KEY}, timeout=5)',
                'resp.raise_for_status()',
              ],
              errorIndex: 1,
              fixes: [
                'Geheime API-Keys gehören niemals fest in den Quellcode — lade sie über `os.environ["API_KEY"]` aus der Umgebung!',
                '`timeout=5` ist zu kurz für HTTP-Requests.',
                '`resp.raise_for_status()` muss vor `requests.get(...)` stehen.',
              ],
              correctFix: 0,
              hints: ['Was passiert, wenn dieser Code in ein Git-Repository gepusht wird?'],
              explain: 'Hartcodierte Secrets im Code landen im Git-Verlauf und werden von Bots in Sekunden missbraucht. Nutze `os.environ`.',
            },
          ],
        }),
      },

      /* ---------- Lektion 24: Mini-App-Architektur, Performance-Fallen & Praxis-Finale ---------- */
      {
        id: 'spy-l24',
        title: 'Mini-App-Architektur, Performance-Fallen (O(n) vs. O(n²)) & Praxis-Finale',
        goal: 'Geschäftslogik sauber von I/O trennen, typische Python-Performance-Fallen (Listen- vs. Set-Suche, String-Konkatenation) erkennen und fundierte Architektur-Entscheidungen treffen.',
        set: makeSet('spy-l24-set', now, {
          kind: 'java',
          topic: 'Software-Architektur, Performance-Fallen & Praxis-Finale',
          intro: 'Im Finale verbindest du alles aus 6 Stufen: Wie strukturierst du eine kleine Python-App wartbar, testbar und tausendmal schneller ohne komplizierte Tricks?',
          style: 'classic',
          format: 'story',
          mission: {
            title: 'Production-Readiness-Review & 1000x Speedup',
            role: 'Lead-Python-Engineer',
            setting: 'Deine Datenabgleich-App ist bei 100 Nutzern blitzschnell, braucht bei 50.000 Nutzern aber plötzlich 40 Sekunden — und ist kaum testbar, weil `input()`, `open()` und Rechenlogik vermischt sind.',
            goal: 'I/O von reiner Logik entkoppeln, $O(n^2)$-Listen-Fallen durch Sets/Dicts auf $O(n)$ beschleunigen und alle Bausteine souverän kombinieren.',
          },
          glossary: [
            { term: 'O(n) vs. O(n²)', def: 'Laufzeitwachstum: $O(n)$ wächst linear mit der Datenmenge; $O(n^2)$ vervierfacht sich schon bei Verdopplung der Daten (z. B. `in liste` in einer Schleife).' },
            { term: 'Separation of Concerns', def: 'Saubere Trennung von Zuständigkeiten: reine Rechenlogik getrennt von Datei-/Netzwerk-/Konsolen-I/O.' },
            { term: 'if __name__ == "__main__":', def: 'Schutzblock in Python-Skripten, damit `main()` nur beim direkten Ausführen läuft — nicht beim Importieren in Tests!' },
          ],
          hook: {
            title: 'Erst tippen: Liste vs. Set bei 50.000 Vergleichen',
            text: 'Du prüfst für jeden von 50.000 Nutzern, ob seine ID in einer Sperrliste mit 50.000 IDs steht:\n- Variante A: `if uid in sperr_liste:` (Liste)\n- Variante B: `if uid in sperr_set:` (Set)\nWie groß ist der Unterschied an Vergleichsschritten im Worst Case?',
            analogy: 'Variante A blättert für jeden einzelnen der 50.000 Gäste das komplette 50.000-Einträge-Telefonbuch von vorn durch; Variante B schlägt direkt in 1 Schritt nach.',
            check: {
              type: 'choice',
              q: 'Warum ist `sperr_set` in einer Schleife über 50.000 Nutzer drastisch schneller als `sperr_liste`?',
              options: [
                'Die Suche im Set kostet im Mittel O(1) (gesamt O(n)), in der Liste O(n) (gesamt O(n²) = Milliarden Schritte)',
                'Sets speichern nur die ersten 100 Elemente',
                'Listen können keine Zahlen vergleichen',
              ],
              correct: 0,
              why: '50.000 × 50.000 = 2,5 Milliarden Vergleiche bei der Liste vs. 50.000 Hash-Zugriffe beim Set — oft Faktor 1.000+ schneller!',
            },
          },
          bites: [
            {
              title: 'Architektur-Grundregel: Reine Logik von I/O trennen',
              text: 'Mische niemals `input()`, `print()`, `open()` oder `requests.get()` mitten in deine Rechenfunktionen! Trenne jede Mini-App in drei klare Schichten: (1) **I/O-Rand** (Dateien/API/CLI lesen), (2) **Reine Kernlogik** (typisierte Funktionen & `@dataclass`-Modelle, die nur Daten reinnehmen und Ergebnisse zurückgeben — super einfach mit `pytest` testbar!), (3) **Einstiegspunkt** unter `if __name__ == "__main__": main()`, damit Tests das Modul importieren können, ohne ungewollt das Hauptprogramm auszulösen.',
              analogy: 'Wie ein Restaurant: Die Küche (Kernlogik) kocht aus Zutaten fertige Gerichte — ganz egal, ob die Bestellung vom Kellner, per App oder im Testlabor hereinkommt.',
              takeaway: 'Reine Funktionen im Kern, I/O an den Rändern, Startcode immer in `if __name__ == "__main__":`.',
              figure: 0,
              check: {
                type: 'choice',
                q: 'Wofür sorgt `if __name__ == "__main__": main()` am Ende einer Python-Datei?',
                options: [
                  '`main()` läuft nur beim direkten Start der Datei, aber nicht, wenn ein Test oder anderes Modul sie per `import` lädt',
                  'Es beschleunigt alle `for`-Schleifen automatisch um das Zehnfache',
                  'Es macht alle Variablen der Datei unveränderlich',
                ],
                correct: 0,
                why: 'Beim Import ist `__name__` der Modulname (nicht `"__main__"`), sodass Hilfsfunktionen gefahrlos getestet und wiederverwendet werden können.',
              },
            },
            {
              title: 'Die 3 häufigsten Python-Performance-Fallen (und ihre O(n)-Lösung)',
              text: '90 % aller „Python ist langsam“-Probleme sind reine Algorithmen-Fallen: (1) **`x in liste` in einer Schleife** ($O(n^2)$) → vor der Schleife einmal `lookup = set(liste)` oder `index = {u["id"]: u for u in users}` bauen ($O(n)$)! (2) **String-Addition in einer Schleife** (`s += zeile` kopiert bei jedem Schritt) → Teile in einer Liste sammeln und am Ende `"".join(teile)` aufrufen! (3) **Wiederholtes Neulesen / Neuberechnen** → Ergebnisse einmal vorab berechnen oder `@functools.lru_cache` nutzen.',
              pitfall: 'Optimiere niemals blind mit unlesbarem Code („Premature Optimization“) — wähle zuerst die richtige Datenstruktur (`set`/`dict` statt `list`) und miss dann echte Engpässe!',
              takeaway: 'Die Wahl der richtigen Datenstruktur (`set`/`dict` für Lookups, `join` für Strings) schlägt jeden Mikro-Trick.',
              check: {
                type: 'tf',
                statement: 'Einen großen Bericht aus 20.000 Zeilen baut man effizienter über eine Liste und `"\\n".join(zeilen)` als über `text = text + zeile` in einer Schleife.',
                answer: true,
                why: 'Genau! Da Strings unveränderlich sind, kopiert `+=` den wachsenden Text wiederholt; `"".join(...)` reserviert den Speicher in einem Rutsch.',
              },
            },
            {
              title: 'Dein Python-Werkzeugkasten aus 6 Stufen im Zusammenspiel',
              text: 'Du hast jetzt das gesamte Python-Fundament gemeistert: **Basis & Datenstrukturen** (f-Strings, Listen, Dicts, Sets, Tupel), **Struktur** (`@dataclass`, OOP, `with open`, CSV/JSON, `re`), **Eleganz** (`yield`, `Counter`, `defaultdict`, Dekoratoren, Datenanalyse) und **Engineering** (Type Hints, PEP 8, `pytest`, `venv`, resiliente APIs, $O(n)$-Architektur). Der Schlüssel zur Meisterschaft ist einfach: klein starten, klar typisieren, Randfälle testen, sauber trennen!',
              analogy: 'Programmieren ist wie Schreinern: Nicht jedes Projekt braucht die Fräsmaschine — der Profi weiß genau, wann der einfache Hobel (Funktion + Dict) besser passt als ein riesiges Klassen-Gerüst.',
              takeaway: 'Einfachheit + Tests + richtige Datenstruktur = wartbare, schnelle Python-Software.',
              check: {
                type: 'choice',
                q: 'Du musst zwei Tabellen mit je 20.000 Kunden über ihre `kunden_id` zusammenführen (Join). Welcher Ansatz ist am schnellsten und saubersten?',
                options: [
                  'Tabelle B einmal als Dictionary `{k["id"]: k for k in tab_b}` indexieren und beim Durchlauf von A in O(1) nachschlagen',
                  'Für jeden Kunden in A mit einer inneren for-Schleife ganz B nach der passenden ID durchsuchen',
                  'Beide Tabellen in einen langen String umwandeln und per Regex durchsuchen',
                ],
                correct: 0,
                why: 'Ein Hash-Index als Dictionary reduziert den Join von $O(n \\cdot m)$ (400 Mio. Schritte) auf $O(n + m)$ (40.000 Schritte)!',
              },
            },
          ],
          figures: [
            {
              caption: 'Schichtenmodell einer wartbaren, leicht testbaren Python-Mini-App.',
              diagram: {
                type: 'layers',
                title: 'Saubere Mini-App-Architektur in Python',
                layers: [
                  { label: 'CLI / API / Datei-I/O (Ränder)', note: 'input(), with open(), requests — dünn & austauschbar' },
                  { label: 'Reine Geschäftslogik (Kern)', note: 'Typisierte Funktionen, @dataclass, O(n)-Algorithmen — 100 % pytest-bar' },
                  { label: 'Validierung & Datenmodelle', note: 'Type Hints, ValueError, Regex, JSON/CSV-Schema' },
                ],
              },
            },
          ],
          example: {
            problem: 'Finde alle aktiven Nutzer-IDs, die **nicht** in der Sperrliste stehen, in linearer Zeit $O(n + m)$ unter Beibehaltung der Reihenfolge.',
            steps: [
              'Sperrliste einmalig in ein Set umwandeln: `gesperrt = set(sperrliste)` ($O(m)$)',
              'Mit List Comprehension `[uid for uid in nutzer if uid not in gesperrt]` filtern ($O(n)$)',
              'Gesamtlaufzeit $O(n + m)$ statt $O(n \\cdot m)$!',
            ],
            code: 'def erlaubte_ids(nutzer: list[int], sperrliste: list[int]) -> list[int]:\n    gesperrt = set(sperrliste)\n    return [uid for uid in nutzer if uid not in gesperrt]',
          },
          program: {
            lang: 'python',
            code: 'kunden = [{"id": 1, "name": "Ada"}, {"id": 2, "name": "Ben"}]\nindex = {k["id"]: k["name"] for k in kunden}\nbestellungen = [2, 1, 2]\nnamen = [index.get(bid, "Unbekannt") for bid in bestellungen]',
            output: 'namen -> ["Ben", "Ada", "Ben"]',
            trace: [
              { line: 2, vars: { index: '{1: "Ada", 2: "Ben"}' }, note: 'Einmaliger Aufbau des O(1)-Lookup-Dictionaries.' },
              { line: 3, vars: { bestellungen: '[2, 1, 2]' }, note: '3 Bestell-IDs zum Nachschlagen.' },
              { line: 4, vars: { namen: '["Ben", "Ada", "Ben"]' }, note: 'Jeder Lookup dauert O(1) — gesamt linear O(n + m)!' },
            ],
          },
          labs: [],
          tasks: [
            {
              type: 'code',
              lang: 'python',
              title: 'O(n)-Join zweier Listen über Dictionary-Index',
              task: 'Schreibe `bestell_summen(kunden: list[dict], bestellungen: list[dict]) -> dict[str, int]`: `kunden` enthält `{"id": ..., "name": ...}`, `bestellungen` enthält `{"kunden_id": ..., "betrag": ...}`. Baue zuerst einen $O(1)$-Index `{id: name}` und summiere die Beträge pro Kundenname (unbekannte IDs ignorieren).',
              starter: 'from collections import defaultdict\n\ndef bestell_summen(kunden: list[dict], bestellungen: list[dict]) -> dict[str, int]:\n    # 1. Index id -> name bauen, 2. Bestellungen in O(n) aufsummieren\n    return {}\n',
              tests: [
                { call: 'bestell_summen([{"id": 1, "name": "Ada"}, {"id": 2, "name": "Ben"}], [{"kunden_id": 1, "betrag": 30}, {"kunden_id": 2, "betrag": 15}, {"kunden_id": 1, "betrag": 20}, {"kunden_id": 99, "betrag": 50}])', expected: "{'Ada': 50, 'Ben': 15}" },
                { call: 'bestell_summen([], [{"kunden_id": 1, "betrag": 10}])', expected: '{}' },
              ],
              hints: ['Baue `id_zu_name = {k["id"]: k["name"] for k in kunden}` und prüfe für jede Bestellung `name = id_zu_name.get(b["kunden_id"])`.'],
              solution: 'from collections import defaultdict\n\ndef bestell_summen(kunden: list[dict], bestellungen: list[dict]) -> dict[str, int]:\n    id_zu_name = {k["id"]: k["name"] for k in kunden}\n    summen: dict[str, int] = defaultdict(int)\n    for b in bestellungen:\n        name = id_zu_name.get(b["kunden_id"])\n        if name is not None:\n            summen[name] += b["betrag"]\n    return dict(summen)',
            },
            {
              type: 'scenario',
              prompt: 'Architektur-Finale: Deine Python-App soll täglich 80.000 Datensätze von einer API laden, gegen eine 30.000er-Sperrliste abgleichen und eine Zusammenfassung speichern. Triff die besten Entscheidungen!',
              start: 's1',
              nodes: [
                {
                  id: 's1',
                  text: 'Zuerst baust du die Programmstruktur. Wie trennst du API-Abruf, Abgleich-Logik und Tests?',
                  choices: [
                    {
                      text: 'Reine Funktionen (mit Type Hints) für den Abgleich trennen von API-/Datei-I/O, plus `if __name__ == "__main__":`',
                      next: 's2',
                      score: 2,
                      feedback: 'Erstklassig! So testest du die gesamte Geschäftslogik in Millisekunden offline mit `pytest`, ganz ohne echte HTTP-Aufrufe.',
                    },
                    {
                      text: 'Alles direkt oben in eine einzige Datei schreiben, die beim Import sofort `requests.get()` startet',
                      next: 's2',
                      score: 0,
                      feedback: 'Schlecht wartbar: Jeder Test-Import würde sofort echte Netzwerkanfragen auslösen.',
                    },
                  ],
                },
                {
                  id: 's2',
                  text: 'Im Probelauf dauert der Abgleich von 80.000 Datensätzen gegen die 30.000er-Sperrliste über 25 Sekunden. Im Code steht `if item["id"] in sperr_liste:`. Wie löst du das?',
                  choices: [
                    {
                      text: 'Die Sperrliste vor der Schleife einmalig mit `sperr_set = set(sperr_liste)` in ein Set umwandeln (O(n) statt O(n²))',
                      score: 2,
                      feedback: 'Volltreffer! Ein einziges `set(...)` drückt die Laufzeit von 25 Sekunden auf unter 0,05 Sekunden!',
                    },
                    {
                      text: 'Den Code in eine `while`-Schleife umschreiben, weil `while` schneller als `for` ist',
                      score: 0,
                      feedback: 'Hilft nicht: Das Problem ist nicht `for` vs `while`, sondern die lineare $O(m)$-Suche `in liste` in jedem Schritt!',
                    },
                  ],
                },
              ],
              hints: ['Denke an Trennung von I/O und reiner Logik sowie an $O(1)$-Hash-Lookups per `set`.'],
            },
            {
              type: 'code',
              lang: 'python',
              title: 'Duplikate in O(n) unter Beibehaltung der Reihenfolge entfernen',
              task: 'Schreibe `entdupliziere(elemente: list) -> list`, die alle doppelten Elemente entfernt, aber die **erste Erscheinungs-Reihenfolge** exakt beibehält — in $O(n)$ mithilfe eines `gesehen`-Sets!',
              starter: 'def entdupliziere(elemente: list) -> list:\n    # Nutze ein gesehen = set() für O(1)-Checks\n    return []\n',
              tests: [
                { call: 'entdupliziere(["b", "a", "b", "c", "a"])', expected: "['b', 'a', 'c']" },
                { call: 'entdupliziere([3, 1, 3, 2, 1])', expected: '[3, 1, 2]' },
                { call: 'entdupliziere([])', expected: '[]' },
              ],
              hints: ['Prüfe `if x not in gesehen: gesehen.add(x); out.append(x)` (oder ab Python 3.7 sogar `list(dict.fromkeys(elemente))`).'],
              solution: 'def entdupliziere(elemente: list) -> list:\n    gesehen = set()\n    out = []\n    for x in elemente:\n        if x not in gesehen:\n            gesehen.add(x)\n            out.append(x)\n    return out',
            },
            {
              type: 'spotError',
              prompt: 'Welche Zeile verursacht bei 50.000 Einträgen eine versteckte $O(n^2)$-Performance-Falle?',
              steps: [
                'def neue_kunden(alle_ids, bekannte_ids):',
                '    neu = []',
                '    for uid in alle_ids:',
                '        if uid not in bekannte_ids:',
                '            neu.append(uid)',
                '    return neu',
              ],
              errorIndex: 3,
              fixes: [
                'Wenn `bekannte_ids` eine Liste ist, durchsucht `uid not in bekannte_ids` sie jedes Mal komplett ($O(n \\cdot m)$) — vorher `bekannt = set(bekannte_ids)` nutzen!',
                '`neu.append(uid)` ist $O(n^2)$.',
                'Eine Funktion darf nicht `alle_ids` und `bekannte_ids` als Parameter haben.',
              ],
              correctFix: 0,
              hints: ['Wie teuer ist `not in` bei einer Liste gegenüber einem Set?'],
              explain: 'Durch ein einmaliges `bekannt = set(bekannte_ids)` vor der Schleife sinkt jeder `not in`-Check auf $O(1)$.',
            },
            {
              type: 'classify',
              prompt: 'Ordne jede Operation ihrer typischen Laufzeit-Klasse in Python zu.',
              groups: ['O(1) – Konstant', 'O(n) – Linear', 'O(n²) – Quadratisch'],
              items: [
                { text: 'x in mein_set oder d.get(key)', group: 0 },
                { text: 'liste[0] oder liste.append(x)', group: 0 },
                { text: 'x in meine_liste oder sum(meine_liste)', group: 1 },
                { text: '"\\n".join(zeilen_liste)', group: 1 },
                { text: 'for x in liste_a: if x in liste_b:', group: 2 },
                { text: 'Verschachtelte for-Schleife über alle Paare (i, j)', group: 2 },
              ],
              hints: ['Hash-Lookups & Indexzugriff = O(1); ein Durchlauf = O(n); Liste-in-Schleife oder Doppelschleife = O(n²).'],
            },
          ],
        }),
      },
    ],
    test: makeSet('spy-st6-test', now, {
      kind: 'java',
      topic: 'Stufentest: Type Hints, Testing, APIs & Performance-Architektur',
      intro: 'Meistere den großen Abschlusstest über Type Hints, Edge Cases, API-Resilienz und O(n)-Datenstrukturen.',
      labs: [],
      tasks: [
        {
          type: 'code',
          lang: 'python',
          title: 'Typisierter Schwellenwert-Filter mit Optional',
          task: 'Schreibe `max_unter(werte: list[int], grenze: int) -> int | None`, die den größten Wert `< grenze` zurückgibt, oder `None`, falls keiner existiert.',
          starter: 'def max_unter(werte: list[int], grenze: int) -> int | None:\n    return None\n',
          tests: [
            { call: 'max_unter([3, 10, 7, 12], 10)', expected: '7' },
            { call: 'max_unter([10, 20], 10)', expected: 'None' },
            { call: 'max_unter([-5, -2], 0)', expected: '-2' },
          ],
          hints: ['Filtere `kandidaten = [w for w in werte if w < grenze]` und gib `max(kandidaten) if kandidaten else None` zurück.'],
          solution: 'def max_unter(werte: list[int], grenze: int) -> int | None:\n    kandidaten = [w for w in werte if w < grenze]\n    return max(kandidaten) if kandidaten else None',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Resilienter HTTP-Status-Prüfer',
          task: 'Schreibe `soll_wiederholen(status: int, versuch: int, max_versuche: int = 3) -> bool`: Gibt genau dann `True` zurück, wenn `versuch < max_versuche` UND `status in {429, 500, 502, 503, 504}` gilt.',
          starter: 'def soll_wiederholen(status: int, versuch: int, max_versuche: int = 3) -> bool:\n    return False\n',
          tests: [
            { call: 'soll_wiederholen(503, 1, 3)', expected: 'True' },
            { call: 'soll_wiederholen(503, 3, 3)', expected: 'False' },
            { call: 'soll_wiederholen(404, 1, 3)', expected: 'False' },
          ],
          hints: ['Prüfe `return versuch < max_versuche and status in {429, 500, 502, 503, 504}`.'],
          solution: 'def soll_wiederholen(status: int, versuch: int, max_versuche: int = 3) -> bool:\n    return versuch < max_versuche and status in {429, 500, 502, 503, 504}',
        },
        {
          type: 'code',
          lang: 'python',
          title: 'Schneller O(n)-Abgleich ohne Listen-Suche',
          task: 'Schreibe `fehlende_ids(erwartet: list[int], vorhanden: list[int]) -> list[int]`, die alle IDs aus `erwartet` zurückgibt, die nicht in `vorhanden` stehen (in Original-Reihenfolge, in O(n) via Set).',
          starter: 'def fehlende_ids(erwartet: list[int], vorhanden: list[int]) -> list[int]:\n    return []\n',
          tests: [
            { call: 'fehlende_ids([10, 20, 30, 40], [20, 40])', expected: '[10, 30]' },
            { call: 'fehlende_ids([1, 2], [1, 2])', expected: '[]' },
          ],
          hints: ['`da = set(vorhanden)` und `return [x for x in erwartet if x not in da]`.'],
          solution: 'def fehlende_ids(erwartet: list[int], vorhanden: list[int]) -> list[int]:\n    da = set(vorhanden)\n    return [x for x in erwartet if x not in da]',
        },
        {
          type: 'multi',
          prompt: 'Welche Best Practices gelten für professionelle Python-Projekte?',
          options: [
            'Jedes Projekt nutzt eine isolierte venv + requirements.txt oder pyproject.toml',
            'API-Keys kommen aus Umgebungsvariablen (os.environ) statt hartcodiert im Code',
            'Fließkommazahlen in Tests werden mit math.isclose oder pytest.approx verglichen',
            'Geschäftslogik sollte immer direkt mit input() und open() in einer Funktion gemischt werden',
          ],
          correct: [0, 1, 2],
          hints: ['Nur Aussage 4 ist falsch — gute Architektur trennt reine Geschäftslogik strikt von I/O!'],
        },
        {
          type: 'spotError',
          prompt: 'Warum scheitert dieser `pytest`-Test trotz mathematisch korrekter Funktion?',
          steps: [
            'def gesamtpreis(a: float, b: float) -> float:',
            '    return a + b',
            'def test_gesamtpreis():',
            '    assert gesamtpreis(0.1, 0.2) == 0.3',
          ],
          errorIndex: 3,
          fixes: [
            'Wegen binärer Fließkomma-Ungenauigkeit (`0.30000000000000004`) muss hier `math.isclose(..., 0.3)` oder `pytest.approx(0.3)` stehen!',
            'Testfunktionen in `pytest` dürfen nicht mit `test_` beginnen.',
            'Type Hints (`: float`) sind in Testdateien verboten.',
          ],
          correctFix: 0,
          hints: ['Denk an das Ergebnis von `0.1 + 0.2 == 0.3` in Python!'],
        },
      ],
    }),
    project: {
      title: 'Capstone-Projekt Stufe 6: Typisierte & getestete Bestell-Analyse-Mini-App',
      brief: 'Kombiniere alle 6 Stufen zu einer sauberen, voll typisierten Mini-App: Parse einen API-JSON-Payload defensiv in `@dataclass`-Objekte, filtere gesperrte Kunden in $O(n)$ per Set, berechne Umsatz & Median je Kategorie und sichere alle Randfälle mit einer kleinen `assert`-Testsuite ab!',
      steps: [
        'Definiere `@dataclass class Bestellung` mit Type Hints (`id: int`, `kunde: str`, `kategorie: str`, `betrag: float`).',
        'Schreibe `lade_bestellungen(json_text: str) -> list[Bestellung]`: Parst JSON sicher (`JSONDecodeError` → `[]`) und ignoriert Einträge mit `betrag <= 0` oder fehlenden Feldern.',
        'Schreibe `erstelle_bericht(bestellungen: list[Bestellung], sperrliste: list[str]) -> dict[str, dict[str, float]]`: Wandle `sperrliste` in ein `set` um ($O(n)$!), gruppiere mit `defaultdict(list)` und liefere je Kategorie `summe` und `median`.',
        'Ergänze unter `if __name__ == "__main__":` mindestens 3 automatisierte `assert`-Tests (inkl. `math.isclose`, leere Eingabe, ungültiges JSON und Sperrliste).',
      ],
      deliverable: 'code',
      starter: `from collections import defaultdict
from dataclasses import dataclass
import json
import math
import statistics

@dataclass
class Bestellung:
    id: int
    kunde: str
    kategorie: str
    betrag: float

def lade_bestellungen(json_text: str) -> list[Bestellung]:
    # TODO: Defensiv parsen & validieren
    return []

def erstelle_bericht(
    bestellungen: list[Bestellung],
    sperrliste: list[str],
) -> dict[str, dict[str, float]]:
    # TODO: O(n)-Filter mit Set + Group-By mit defaultdict + summe & median
    return {}

if __name__ == "__main__":
    # TODO: Selbsttest mit assert & math.isclose
    pass
`,
      rubric: [
        { criterion: 'Saubere @dataclass mit präzisen Type Hints und PEP-8-Stil', points: 2 },
        { criterion: 'Defensives JSON-Parsing inkl. JSONDecodeError- und Betrags-Validierung', points: 3 },
        { criterion: 'O(n)-Sperrlisten-Abgleich per Set und korrekte Group-By-Aggregation (Summe & Median)', points: 3 },
        { criterion: 'Isolierte Test-Assertions (inkl. Edge Cases & math.isclose) im __main__-Guard', points: 2 },
      ],
      solution: `from collections import defaultdict
from dataclasses import dataclass
import json
import math
import statistics

@dataclass
class Bestellung:
    id: int
    kunde: str
    kategorie: str
    betrag: float

def lade_bestellungen(json_text: str) -> list[Bestellung]:
    try:
        roh = json.loads(json_text)
    except json.JSONDecodeError:
        return []
    if not isinstance(roh, list):
        return []
    out: list[Bestellung] = []
    for item in roh:
        if not isinstance(item, dict):
            continue
        try:
            betrag = float(item["betrag"])
            if betrag <= 0:
                continue
            out.append(
                Bestellung(
                    id=int(item["id"]),
                    kunde=str(item["kunde"]).strip(),
                    kategorie=str(item["kategorie"]).strip(),
                    betrag=betrag,
                )
            )
        except (KeyError, TypeError, ValueError):
            continue
    return out

def erstelle_bericht(
    bestellungen: list[Bestellung],
    sperrliste: list[str],
) -> dict[str, dict[str, float]]:
    gesperrt = set(sperrliste)
    gruppen: dict[str, list[float]] = defaultdict(list)
    for b in bestellungen:
        if b.kunde not in gesperrt:
            gruppen[b.kategorie].append(b.betrag)
    return {
        kat: {
            "summe": round(sum(werte), 2),
            "median": round(statistics.median(werte), 2),
        }
        for kat, werte in gruppen.items()
    }

if __name__ == "__main__":
    assert lade_bestellungen("{kaputt") == []
    sample = json.dumps([
        {"id": 1, "kunde": "Ada", "kategorie": "Buch", "betrag": 12.5},
        {"id": 2, "kunde": "Spam", "kategorie": "Buch", "betrag": 999.0},
        {"id": 3, "kunde": "Ben", "kategorie": "Buch", "betrag": 17.5},
        {"id": 4, "kunde": "Ada", "kategorie": "Buch", "betrag": -5.0},
    ])
    items = lade_bestellungen(sample)
    assert len(items) == 3
    bericht = erstelle_bericht(items, ["Spam"])
    assert math.isclose(bericht["Buch"]["summe"], 30.0)
    assert math.isclose(bericht["Buch"]["median"], 15.0)`,
    },
  };
}

export function buildPythonStagesB(now: number): Stage[] {
  return [buildStage4(now), buildStage5(now), buildStage6(now)];
}
