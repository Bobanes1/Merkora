import { useMemo, useState } from 'react';
import { cleanCardText, findConfusableCards, localVoiceMatch } from '../lib/interference';
import { addCards, useStore, type Card, type Deck, type NewCard } from '../lib/store';
import { notify, undoable } from '../lib/undo';
import { truncate, uid } from '../lib/util';
import {
  IconCards,
  IconCheck,
  IconClose,
  IconEye,
  IconPlus,
  IconRefresh,
  IconShuffle,
  IconSparkle,
  IconTrash,
} from './Icons';
import { Modal } from './Modal';

export type ConfusionMatrixModalProps = {
  deckId?: string;
  initialTitle?: string;
  onClose: () => void;
};

export type ConfusionRow = {
  id: string;
  criterion: string;
  cells: string[];
};

export type ConfusionMatrixDoc = {
  id: string;
  title: string;
  deckId?: string;
  terms: string[];
  rows: ConfusionRow[];
  updatedAt: number;
};

type MatrixPreset = {
  id: string;
  subject: string;
  title: string;
  terms: string[];
  rows: { criterion: string; cells: string[] }[];
};

type ConfusablePairSuggestion = {
  id: string;
  deckId: string;
  deckName: string;
  cardA: Card;
  cardB: Card;
  score: number;
  sharedTerms: string[];
};

type CellTestResult = {
  status: 'known' | 'retry';
  typed?: string;
  matchPercent?: number;
};

const STORAGE_KEY = 'merkora.confusionMatrices.v1';

const PRESETS: MatrixPreset[] = [
  {
    id: 'bio-mitose-meiose',
    subject: 'Biologie',
    title: 'Mitose vs. Meiose',
    terms: ['Mitose', 'Meiose'],
    rows: [
      {
        criterion: 'Definition & Ziel',
        cells: [
          'Zellteilung für Wachstum & Regeneration: erzeugt 2 genetisch identische Tochterzellen.',
          'Reduktionsteilung zur Bildung von Keimzellen (Gameten): erzeugt 4 genetisch verschiedene Tochterzellen.',
        ],
      },
      {
        criterion: 'Chromosomensatz',
        cells: ['Bleibt diploid (2n → 2n).', 'Wird halbiert: diploid zu haploid (2n → 1n).'],
      },
      {
        criterion: 'Anzahl Teilungen',
        cells: ['1 Kernteilung (Pro-, Meta-, Ana-, Telophase).', '2 Teilungen (Meiose I + Meiose II) mit Crossing-over in Prophase I.'],
      },
      {
        criterion: 'Typische Falle',
        cells: ['Kein Crossing-over; Schwesterchromatiden trennen sich direkt in der Anaphase.', 'In Anaphase I werden homologe Chromosomen getrennt, erst in Anaphase II die Chromatiden!'],
      },
    ],
  },
  {
    id: 'cs-tcp-udp',
    subject: 'Informatik',
    title: 'TCP vs. UDP',
    terms: ['TCP', 'UDP'],
    rows: [
      {
        criterion: 'Verbindung & Zuverlässigkeit',
        cells: ['Verbindungsorientiert (3-Way-Handshake), garantiert Reihenfolge & Neuübertragung bei Verlust.', 'Verbindungslos („Fire & Forget“), keine Empfangsbestätigung, Pakete können verloren gehen.'],
      },
      {
        criterion: 'Typischer Einsatz',
        cells: ['HTTP/HTTPS, E-Mail (SMTP), Dateiübertragung (SSH/FTP) – wo jedes Byte stimmen muss.', 'Video-Calls, Online-Gaming, DNS, Live-Streaming – wo geringe Latenz wichtiger ist als Perfektion.'],
      },
      {
        criterion: 'Wichtigster Unterschied',
        cells: ['Fluss- & Staukontrolle, größerer Header (mind. 20 Bytes), höherer Overhead.', 'Minimaler Header (8 Bytes), extrem schnell und ressourcensparend.'],
      },
      {
        criterion: 'Typische Falle',
        cells: ['TCP ist nicht automatisch verschlüsselt (erst TLS macht HTTPS sicher).', 'UDP prüft zwar per Checksumme auf Bitfehler, fordert aber defekte Pakete nicht neu an.'],
      },
    ],
  },
  {
    id: 'stat-mittelwert-median',
    subject: 'Statistik',
    title: 'Mittelwert vs. Median',
    terms: ['Arithmetischer Mittelwert', 'Median (Zentralwert)'],
    rows: [
      {
        criterion: 'Definition & Berechnung',
        cells: ['Summe aller Werte geteilt durch die Anzahl n.', 'Mittlerer Wert einer sortierten Datenreihe (bei geradem n: Schnitt der beiden mittleren Werte).'],
      },
      {
        criterion: 'Ausreißer-Empfindlichkeit',
        cells: ['Stark empfindlich: ein einzelner Extremwert zieht den Mittelwert stark weg.', 'Robust gegenüber Ausreißern – Extremwerte ändern die Mitte kaum.'],
      },
      {
        criterion: 'Typischer Einsatz',
        cells: ['Symmetrische, metrische Verteilungen (z. B. Messwerte, Körpergröße, Notenschnitt).', 'Schiefe Verteilungen (z. B. Einkommen, Immobilienpreise) sowie mindestens ordinalskalierte Daten.'],
      },
      {
        criterion: 'Typische Falle',
        cells: ['Bei rechtsschiefen Daten (Gehälter) wirkt der Mittelwert künstlich zu hoch.', 'Vor der Berechnung des Medians das Sortieren der Daten nicht vergessen!'],
      },
    ],
  },
  {
    id: 'recht-besitz-eigentum',
    subject: 'Recht',
    title: 'Besitz vs. Eigentum',
    terms: ['Besitz', 'Eigentum'],
    rows: [
      {
        criterion: 'Definition',
        cells: ['Tatsächliche Sachherrschaft über eine Sache (Faktum: Wer hat die Sache gerade in der Hand?).', 'Umfassendes rechtliches Vollrecht an einer Sache (Recht: Wem gehört die Sache rechtlich?).'],
      },
      {
        criterion: 'Typisches Beispiel',
        cells: ['Mieter einer Wohnung, Entleiher eines Buches – und sogar ein Dieb ist Besitzer.', 'Vermieter der Wohnung oder Käufer nach wirksamer Übereignung ist Eigentümer.'],
      },
      {
        criterion: 'Wichtigster Unterschied',
        cells: ['Kann ohne Vertrag durch bloße Übergabe/Ergreifung entstehen; Schutz gegen verbotene Eigenmacht.', 'Berechtigt zu Nutzung, Verkauf, Belastung und Ausschluss Dritter im Rahmen des Gesetzes.'],
      },
      {
        criterion: 'Typische Falle',
        cells: ['Im Alltag sagt man „Hausbesitzer“, meint aber juristisch fast immer den Eigentümer!', 'Eigentum geht nicht schon mit dem Kaufvertrag über, sondern erst durch Übergabe/Eintragung (Trennungsprinzip).'],
      },
    ],
  },
];

const QUICK_CRITERIA = ['Definition', 'Typischer Einsatz', 'Wichtigster Unterschied', 'Typische Falle', 'Formel / Merkregel'];

function loadSavedMatrices(): ConfusionMatrixDoc[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (x): x is ConfusionMatrixDoc =>
        Boolean(x && typeof x.id === 'string' && typeof x.title === 'string' && Array.isArray(x.terms) && Array.isArray(x.rows)),
    );
  } catch {
    return [];
  }
}

function persistSavedMatrices(list: ConfusionMatrixDoc[]) {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, 40)));
  } catch {
    // ignore quota errors
  }
}

function makeBlankDoc(title = 'Neue Vergleichs-Matrix', deckId?: string): ConfusionMatrixDoc {
  return {
    id: uid(),
    title,
    deckId,
    terms: ['Begriff A', 'Begriff B'],
    rows: [
      { id: uid(), criterion: 'Definition', cells: ['', ''] },
      { id: uid(), criterion: 'Typischer Einsatz', cells: ['', ''] },
      { id: uid(), criterion: 'Wichtigster Unterschied', cells: ['', ''] },
      { id: uid(), criterion: 'Typische Falle', cells: ['', ''] },
    ],
    updatedAt: Date.now(),
  };
}

function docFromPreset(preset: MatrixPreset, deckId?: string): ConfusionMatrixDoc {
  return {
    id: uid(),
    title: preset.title,
    deckId,
    terms: [...preset.terms],
    rows: preset.rows.map((r) => ({ id: uid(), criterion: r.criterion, cells: [...r.cells] })),
    updatedAt: Date.now(),
  };
}

function detectConfusablePairs(decks: Deck[], filterDeckId?: string): ConfusablePairSuggestion[] {
  const scopeDecks = filterDeckId
    ? decks.filter((d) => d.id === filterDeckId && !d.archived)
    : decks.filter((d) => !d.archived);

  const pairs: ConfusablePairSuggestion[] = [];
  const seenPair = new Set<string>();

  for (const deck of scopeDecks) {
    const active = deck.cards.filter((c) => !c.suspended);
    if (active.length < 2) continue;

    // Prioritize cards with lapses / marked / recently reviewed so large decks stay instant
    const targets = [...active]
      .sort((a, b) => (b.srs.lapses - a.srs.lapses) || (Number(Boolean(b.marked)) - Number(Boolean(a.marked))) || (b.srs.reps - a.srs.reps))
      .slice(0, 45);

    for (const card of targets) {
      const matches = findConfusableCards(active, card, 2);
      for (const m of matches) {
        const key = card.id < m.card.id ? `${card.id}|${m.card.id}` : `${m.card.id}|${card.id}`;
        if (seenPair.has(key)) continue;
        seenPair.add(key);
        pairs.push({
          id: key,
          deckId: deck.id,
          deckName: deck.name,
          cardA: card,
          cardB: m.card,
          score: m.score,
          sharedTerms: m.sharedTerms,
        });
      }
    }
  }

  return pairs
    .sort((a, b) => b.score - a.score)
    .slice(0, 6);
}

const CM_CSS = `
.modal.cm-modal {
  width: min(1140px, 95vw);
  max-height: calc(100vh - 28px);
}
.cm-modal .modal-body {
  padding: 14px 18px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  overflow-y: auto;
  max-height: 76vh;
}
.cm-top-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--r-md);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.cm-suggestions {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--r-md);
  background: var(--tint);
  border: 1px solid var(--line-strong);
}
.cm-sug-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(250px, 1fr));
  gap: 8px;
}
.cm-sug-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px 10px;
  border-radius: var(--r-sm);
  background: var(--surface);
  border: 1px solid var(--border);
}
.cm-sug-pair {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.3;
}
.cm-preset-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
.cm-chip {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 999px;
  padding: 4px 10px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  gap: 5px;
}
.cm-chip:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.cm-chip.active {
  background: var(--primary-soft);
  border-color: var(--primary);
  color: var(--primary-ink);
}
.cm-table-wrap {
  width: 100%;
  overflow-x: auto;
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  background: var(--surface);
}
.cm-table {
  width: 100%;
  border-collapse: collapse;
  min-width: 580px;
}
.cm-table th,
.cm-table td {
  border: 1px solid var(--border);
  padding: 8px;
  vertical-align: top;
}
.cm-table thead th {
  background: var(--surface-2);
  color: var(--ink);
  font-weight: 700;
  text-align: left;
}
.cm-crit-col {
  width: 190px;
  min-width: 160px;
  background: var(--surface-2);
}
.cm-th-inner {
  display: flex;
  align-items: center;
  gap: 4px;
}
.cm-th-input {
  flex: 1;
  min-width: 0;
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink);
  font-weight: 700;
  font-size: 13px;
  padding: 4px 6px;
  border-radius: var(--r-xs);
}
.cm-th-input:hover,
.cm-th-input:focus {
  border-color: var(--primary);
  background: var(--surface);
  outline: none;
}
.cm-cell-area {
  width: 100%;
  min-height: 62px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--text);
  font-family: inherit;
  font-size: 13px;
  line-height: 1.4;
  resize: vertical;
  padding: 4px 6px;
  border-radius: var(--r-xs);
}
.cm-cell-area:hover,
.cm-cell-area:focus {
  border-color: var(--primary);
  background: var(--surface-2);
  outline: none;
}
.cm-test-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: var(--r-md);
  background: var(--primary-soft);
  border: 1px solid var(--line-strong);
  color: var(--primary-ink);
}
.cm-hidden-btn {
  width: 100%;
  min-height: 60px;
  border: 1.5px dashed var(--primary);
  background: var(--tint);
  color: var(--primary-ink);
  border-radius: var(--r-sm);
  font-size: 12.5px;
  font-weight: 700;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px;
}
.cm-hidden-btn:hover {
  background: var(--primary-soft);
}
.cm-cell-test-box {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 6px;
  border-radius: var(--r-sm);
  background: var(--surface-2);
  border: 1px solid var(--primary);
}
.cm-cell-done {
  padding: 6px 8px;
  border-radius: var(--r-sm);
  font-size: 13px;
  line-height: 1.4;
}
.cm-cell-done.known {
  background: var(--ok-soft);
  border: 1px solid var(--ok);
  color: var(--text);
}
.cm-cell-done.retry {
  background: var(--bad-soft);
  border: 1px solid var(--danger);
  color: var(--text);
}
.cm-cell-anchor {
  padding: 6px 8px;
  font-size: 13px;
  color: var(--text);
  line-height: 1.4;
}
.cm-match-pill {
  display: inline-block;
  font-size: 11px;
  font-weight: 700;
  padding: 2px 7px;
  border-radius: 999px;
}
.cm-match-pill.strong { background: var(--ok-soft); color: var(--ok-ink); }
.cm-match-pill.partial { background: var(--warn-soft); color: var(--warn-ink); }
.cm-match-pill.weak { background: var(--bad-soft); color: var(--bad-ink); }
.cm-footer-bar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  width: 100%;
}
.cm-saved-strip {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
`;

export function ConfusionMatrixModal({
  deckId,
  initialTitle,
  onClose,
}: ConfusionMatrixModalProps) {
  const decks = useStore((s) => s.data.decks);
  const activeDecks = useMemo(() => decks.filter((d) => !d.archived), [decks]);

  const [savedList, setSavedList] = useState<ConfusionMatrixDoc[]>(() => loadSavedMatrices());
  const [doc, setDoc] = useState<ConfusionMatrixDoc>(() => {
    const existing = loadSavedMatrices();
    if (!initialTitle && deckId) {
      const match = existing.find((m) => m.deckId === deckId);
      if (match) return match;
    }
    return makeBlankDoc(initialTitle?.trim() || 'Begriffs- & Verwechslungs-Matrix', deckId);
  });

  const [targetDeckId, setTargetDeckId] = useState<string>(() => {
    if (deckId && activeDecks.some((d) => d.id === deckId)) return deckId;
    return activeDecks[0]?.id ?? '';
  });

  const [showSuggestions, setShowSuggestions] = useState(true);

  // Active recall ("Zellen testen") state
  const [mode, setMode] = useState<'edit' | 'test'>('edit');
  const [maskStrategy, setMaskStrategy] = useState<'all' | 'random'>('all');
  const [maskedKeys, setMaskedKeys] = useState<Record<string, boolean>>({});
  const [activeCellKey, setActiveCellKey] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [revealedCheck, setRevealedCheck] = useState<{
    key: string;
    matchPercent?: number;
    verdict?: 'strong' | 'partial' | 'weak';
    matchedTerms?: string[];
    missedTerms?: string[];
  } | null>(null);
  const [testResults, setTestResults] = useState<Record<string, CellTestResult>>({});

  // Auto-detected confusable pairs from Merkora's interference engine
  const suggestions = useMemo(
    () => detectConfusablePairs(activeDecks, deckId),
    [activeDecks, deckId],
  );

  // Count how many filled cells exist
  const filledCellKeys = useMemo(() => {
    const keys: string[] = [];
    doc.rows.forEach((r) => {
      r.cells.forEach((val, ci) => {
        if (val.trim()) keys.push(`${r.id}:${ci}`);
      });
    });
    return keys;
  }, [doc.rows]);

  // Count contrast cards that will be generated
  const contrastCardsPreview = useMemo((): NewCard[] => {
    const cards: NewCard[] = [];
    const baseTags = ['Kontrast', ...(doc.title.trim() ? [doc.title.trim()] : [])];
    for (const row of doc.rows) {
      const crit = row.criterion.trim() || 'Vergleich';
      const populated = doc.terms
        .map((term, idx) => ({ term: term.trim() || `Begriff ${idx + 1}`, val: (row.cells[idx] ?? '').trim() }))
        .filter((x) => x.val.length > 0);
      if (populated.length < 2) continue;

      for (let i = 0; i < populated.length; i++) {
        for (let j = i + 1; j < populated.length; j++) {
          const a = populated[i];
          const b = populated[j];
          cards.push({
            front: `Worin unterscheiden sich **${a.term}** und **${b.term}** beim Kriterium „${crit}“?`,
            back: `**${a.term}:** ${a.val}\n\n**${b.term}:** ${b.val}`,
            tags: baseTags,
          });
        }
      }
    }
    return cards;
  }, [doc]);

  // Start or reset active recall test mode
  const startTestMode = (strategy: 'all' | 'random' = maskStrategy) => {
    const nextMasked: Record<string, boolean> = {};
    if (strategy === 'all') {
      filledCellKeys.forEach((k) => {
        nextMasked[k] = true;
      });
    } else {
      // Mask ~50% randomly (at least 1 cell)
      const shuffled = [...filledCellKeys].sort(() => Math.random() - 0.5);
      const count = Math.max(1, Math.ceil(shuffled.length * 0.5));
      shuffled.slice(0, count).forEach((k) => {
        nextMasked[k] = true;
      });
    }
    setMaskStrategy(strategy);
    setMaskedKeys(nextMasked);
    setTestResults({});
    setActiveCellKey(null);
    setTypedAnswer('');
    setRevealedCheck(null);
    setMode('test');
  };

  const totalMasked = useMemo(() => Object.keys(maskedKeys).filter((k) => maskedKeys[k]).length, [maskedKeys]);
  const gradedKnown = useMemo(
    () => Object.entries(testResults).filter(([k, r]) => maskedKeys[k] && r.status === 'known').length,
    [testResults, maskedKeys],
  );
  const gradedTotal = useMemo(
    () => Object.keys(testResults).filter((k) => maskedKeys[k]).length,
    [testResults, maskedKeys],
  );
  const hitRate = gradedTotal > 0 ? Math.round((gradedKnown / gradedTotal) * 100) : null;

  // Matrix edit helpers
  const updateTerm = (idx: number, val: string) => {
    setDoc((prev) => ({
      ...prev,
      terms: prev.terms.map((t, i) => (i === idx ? val : t)),
      updatedAt: Date.now(),
    }));
  };

  const addTerm = () => {
    if (doc.terms.length >= 5) return;
    const label = `Begriff ${String.fromCharCode(65 + doc.terms.length)}`;
    setDoc((prev) => ({
      ...prev,
      terms: [...prev.terms, label],
      rows: prev.rows.map((r) => ({ ...r, cells: [...r.cells, ''] })),
      updatedAt: Date.now(),
    }));
  };

  const removeTerm = (idx: number) => {
    if (doc.terms.length <= 2) return;
    setDoc((prev) => ({
      ...prev,
      terms: prev.terms.filter((_, i) => i !== idx),
      rows: prev.rows.map((r) => ({ ...r, cells: r.cells.filter((_, i) => i !== idx) })),
      updatedAt: Date.now(),
    }));
  };

  const updateCriterion = (rowId: string, val: string) => {
    setDoc((prev) => ({
      ...prev,
      rows: prev.rows.map((r) => (r.id === rowId ? { ...r, criterion: val } : r)),
      updatedAt: Date.now(),
    }));
  };

  const updateCell = (rowId: string, colIdx: number, val: string) => {
    setDoc((prev) => ({
      ...prev,
      rows: prev.rows.map((r) =>
        r.id === rowId ? { ...r, cells: r.cells.map((c, i) => (i === colIdx ? val : c)) } : r,
      ),
      updatedAt: Date.now(),
    }));
  };

  const addRow = (criterion = '') => {
    setDoc((prev) => ({
      ...prev,
      rows: [...prev.rows, { id: uid(), criterion, cells: prev.terms.map(() => '') }],
      updatedAt: Date.now(),
    }));
  };

  const removeRow = (rowId: string) => {
    setDoc((prev) => ({
      ...prev,
      rows: prev.rows.filter((r) => r.id !== rowId),
      updatedAt: Date.now(),
    }));
  };

  // Load suggestion pair into editable matrix
  const loadSuggestionPair = (sug: ConfusablePairSuggestion) => {
    const frontA = truncate(cleanCardText(sug.cardA.front), 56) || 'Begriff A';
    const frontB = truncate(cleanCardText(sug.cardB.front), 56) || 'Begriff B';
    const backA = cleanCardText(sug.cardA.back);
    const backB = cleanCardText(sug.cardB.back);
    const hintA = sug.cardA.hint?.trim() ?? '';
    const hintB = sug.cardB.hint?.trim() ?? '';

    setDoc({
      id: uid(),
      title: `${truncate(frontA, 28)} vs. ${truncate(frontB, 28)}`,
      deckId: sug.deckId,
      terms: [frontA, frontB],
      rows: [
        { id: uid(), criterion: 'Definition / Kern', cells: [backA, backB] },
        { id: uid(), criterion: 'Typischer Einsatz', cells: ['', ''] },
        { id: uid(), criterion: 'Wichtigster Unterschied', cells: ['', ''] },
        { id: uid(), criterion: 'Typische Falle', cells: [hintA, hintB] },
      ],
      updatedAt: Date.now(),
    });
    setTargetDeckId(sug.deckId);
    setMode('edit');
    setShowSuggestions(false);
    notify('Verwechslungs-Paar in die Matrix geladen');
  };

  const loadPreset = (preset: MatrixPreset) => {
    setDoc(docFromPreset(preset, targetDeckId || deckId));
    setMode('edit');
    notify(`Beispiel „${preset.title}“ geladen`);
  };

  const saveCurrentMatrix = () => {
    const cleanDoc: ConfusionMatrixDoc = {
      ...doc,
      title: doc.title.trim() || doc.terms.join(' vs. '),
      deckId: targetDeckId || doc.deckId,
      updatedAt: Date.now(),
    };
    setDoc(cleanDoc);
    const next = [cleanDoc, ...savedList.filter((m) => m.id !== cleanDoc.id)];
    setSavedList(next);
    persistSavedMatrices(next);
    notify(`Matrix „${cleanDoc.title}“ gespeichert`);
  };

  const deleteSavedMatrix = (id: string) => {
    const next = savedList.filter((m) => m.id !== id);
    setSavedList(next);
    persistSavedMatrices(next);
    notify('Gespeicherte Matrix entfernt');
  };

  const generateContrastCards = () => {
    if (!targetDeckId || !contrastCardsPreview.length) return;
    const deckName = activeDecks.find((d) => d.id === targetDeckId)?.name ?? 'Deck';
    const count = contrastCardsPreview.length;
    undoable(`${count} Kontrast-${count === 1 ? 'Karte' : 'Karten'} erstellt`, () => {
      addCards(targetDeckId, contrastCardsPreview);
    });
    notify(`${count} Kontrast-${count === 1 ? 'Karte' : 'Karten'} in „${deckName}“ erstellt`);
  };

  const checkTypedCell = (cellKey: string, expected: string) => {
    const res = localVoiceMatch(typedAnswer, expected);
    setRevealedCheck({
      key: cellKey,
      matchPercent: res.percent,
      verdict: res.verdict,
      matchedTerms: res.matchedTerms,
      missedTerms: res.missedTerms,
    });
  };

  const markCellResult = (cellKey: string, status: 'known' | 'retry') => {
    setTestResults((prev) => ({
      ...prev,
      [cellKey]: {
        status,
        typed: typedAnswer.trim() || undefined,
        matchPercent: revealedCheck?.key === cellKey ? revealedCheck.matchPercent : undefined,
      },
    }));
    setActiveCellKey(null);
    setTypedAnswer('');
    setRevealedCheck(null);
  };

  return (
    <Modal
      wide
      title="Begriffs- & Verwechslungs-Matrix"
      onClose={onClose}
      className="cm-modal"
      footer={
        <div className="cm-footer-bar">
          <div className="row-gap" style={{ gap: 8, flexWrap: 'wrap' }}>
            {activeDecks.length > 0 ? (
              <>
                <select
                  className="select"
                  aria-label="Ziel-Deck für Kontrast-Karten"
                  style={{ maxWidth: 220, height: 34 }}
                  value={targetDeckId}
                  onChange={(e) => setTargetDeckId(e.target.value)}
                >
                  {activeDecks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  className="btn primary"
                  disabled={!contrastCardsPreview.length || !targetDeckId}
                  onClick={generateContrastCards}
                  title="Erzeugt für jede ausgefüllte Zeile/Paar gezielte Gegenüberstellungs-Karten im gewählten Deck"
                >
                  <IconCards size={15} /> {contrastCardsPreview.length} Kontrast-
                  {contrastCardsPreview.length === 1 ? 'Karte' : 'Karten'} erzeugen
                </button>
              </>
            ) : (
              <span className="small muted">Erstelle zuerst ein Deck, um Kontrast-Karten direkt zu speichern.</span>
            )}
          </div>
          <div className="row-gap" style={{ gap: 6 }}>
            <button type="button" className="btn outline" onClick={saveCurrentMatrix}>
              <IconCheck size={14} /> Matrix speichern
            </button>
            <button type="button" className="btn ghost" onClick={onClose}>
              Schließen
            </button>
          </div>
        </div>
      }
    >
      <style>{CM_CSS}</style>

      {/* Top Strip: Title, Mode Switch & Saved Matrices */}
      <div className="cm-top-strip">
        <div className="row-gap" style={{ gap: 8, flex: '1 1 260px' }}>
          <input
            className="input"
            aria-label="Titel der Matrix"
            value={doc.title}
            onChange={(e) => setDoc((prev) => ({ ...prev, title: e.target.value, updatedAt: Date.now() }))}
            placeholder="z. B. Mitose vs. Meiose"
            style={{ fontWeight: 700 }}
          />
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => {
              setDoc(makeBlankDoc('Neue Vergleichs-Matrix', targetDeckId || deckId));
              setMode('edit');
            }}
            title="Leere Matrix beginnen"
          >
            <IconPlus size={13} /> Neu
          </button>
        </div>

        <div className="row-gap" style={{ gap: 6, flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`btn sm ${mode === 'edit' ? 'primary' : 'outline'}`}
            onClick={() => setMode('edit')}
          >
            Bearbeiten
          </button>
          <button
            type="button"
            className={`btn sm ${mode === 'test' ? 'primary' : 'outline'}`}
            disabled={filledCellKeys.length === 0}
            onClick={() => startTestMode(maskStrategy)}
            title={filledCellKeys.length === 0 ? 'Fülle erst mindestens eine Zelle aus' : 'Zellen verdecken und aktiv abfragen'}
          >
            <IconEye size={14} /> Zellen testen ({filledCellKeys.length})
          </button>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => setShowSuggestions((v) => !v)}
          >
            <IconSparkle size={13} /> Vorschläge {showSuggestions ? 'ausblenden' : `(${suggestions.length + PRESETS.length})`}
          </button>
        </div>
      </div>

      {/* Saved Matrices Strip */}
      {savedList.length > 0 && (
        <div className="cm-saved-strip">
          <span className="small muted" style={{ fontWeight: 700 }}>Gespeichert:</span>
          {savedList.map((m) => (
            <span key={m.id} className={`cm-chip${doc.id === m.id ? ' active' : ''}`}>
              <span
                role="button"
                tabIndex={0}
                onClick={() => {
                  setDoc(m);
                  if (m.deckId && activeDecks.some((d) => d.id === m.deckId)) setTargetDeckId(m.deckId);
                  setMode('edit');
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setDoc(m);
                    setMode('edit');
                  }
                }}
              >
                {m.title} ({m.terms.length}×{m.rows.length})
              </span>
              <button
                type="button"
                aria-label={`Matrix ${m.title} löschen`}
                onClick={(e) => {
                  e.stopPropagation();
                  deleteSavedMatrix(m.id);
                }}
                style={{ border: 0, background: 'transparent', padding: 0, cursor: 'pointer', color: 'inherit', display: 'inline-flex' }}
              >
                <IconClose size={11} />
              </button>
            </span>
          ))}
        </div>
      )}

      {/* Auto-detected Confusable Pairs + 4 Subject Presets */}
      {showSuggestions && (
        <div className="cm-suggestions">
          <div className="row-between" style={{ gap: 8 }}>
            <b style={{ fontSize: 12.5, color: 'var(--ink)' }}>
              <IconSparkle size={13} /> Sofort-Beispiele & erkannte Verwechslungs-Paare
            </b>
            <button type="button" className="btn ghost sm" onClick={() => setShowSuggestions(false)}>
              <IconClose size={12} />
            </button>
          </div>

          <div className="cm-preset-bar">
            <span className="small muted">Fach-Beispiele:</span>
            {PRESETS.map((p) => (
              <button key={p.id} type="button" className="cm-chip" onClick={() => loadPreset(p)}>
                <span>{p.subject}:</span> <strong>{p.title}</strong>
              </button>
            ))}
          </div>

          {suggestions.length > 0 ? (
            <>
              <span className="small muted" style={{ fontWeight: 600 }}>
                Aus deinen Karten erkannt ({suggestions.length} ähnliche Paare):
              </span>
              <div className="cm-sug-grid">
                {suggestions.map((sug) => (
                  <div key={sug.id} className="cm-sug-card">
                    <div className="cm-sug-pair">
                      {truncate(cleanCardText(sug.cardA.front), 38)} <span className="muted">↔</span>{' '}
                      {truncate(cleanCardText(sug.cardB.front), 38)}
                    </div>
                    <div className="small muted">
                      {sug.deckName} · {Math.round(Math.min(0.99, sug.score) * 100)}% Ähnlichkeit
                      {sug.sharedTerms.length > 0 ? ` · ${sug.sharedTerms.slice(0, 2).join(', ')}` : ''}
                    </div>
                    <button
                      type="button"
                      className="btn outline sm"
                      style={{ alignSelf: 'flex-start' }}
                      onClick={() => loadSuggestionPair(sug)}
                    >
                      Vergleiche diese Begriffe
                    </button>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <p className="small muted" style={{ margin: 0 }}>
              Noch keine Verwechslungs-Paare im Deck erkannt – probiere eines der 4 Fach-Beispiele oben oder fülle eigene Begriffe aus.
            </p>
          )}
        </div>
      )}

      {/* Test Mode Controls & Live Score */}
      {mode === 'test' && (
        <div className="cm-test-bar">
          <div className="row-gap" style={{ gap: 8, flexWrap: 'wrap' }}>
            <strong>Aktiv-Abfrage:</strong>
            <button
              type="button"
              className={`btn sm ${maskStrategy === 'all' ? 'primary' : 'outline'}`}
              onClick={() => startTestMode('all')}
            >
              Alle verdecken
            </button>
            <button
              type="button"
              className={`btn sm ${maskStrategy === 'random' ? 'primary' : 'outline'}`}
              onClick={() => startTestMode('random')}
            >
              <IconShuffle size={13} /> Zufällig (50%)
            </button>
            <button type="button" className="btn ghost sm" onClick={() => startTestMode(maskStrategy)}>
              <IconRefresh size={13} /> Neu starten
            </button>
          </div>
          <div className="row-gap" style={{ gap: 10, fontSize: 13, fontWeight: 700 }}>
            <span>
              Trefferquote: {hitRate !== null ? `${hitRate}% (${gradedKnown}/${gradedTotal})` : '–'}
            </span>
            <span className="small" style={{ opacity: 0.85 }}>
              Offen: {Math.max(0, totalMasked - gradedTotal)} / {totalMasked}
            </span>
          </div>
        </div>
      )}

      {/* Editable / Testable Matrix Table */}
      <div className="cm-table-wrap">
        <table className="cm-table">
          <thead>
            <tr>
              <th className="cm-crit-col">
                <div className="row-between" style={{ gap: 4 }}>
                  <span>Kriterium</span>
                  {mode === 'edit' && doc.terms.length < 5 && (
                    <button
                      type="button"
                      className="btn outline sm"
                      style={{ padding: '2px 6px', fontSize: 11 }}
                      onClick={addTerm}
                      title="Weiteren Begriff als Spalte hinzufügen (bis zu 5)"
                    >
                      <IconPlus size={11} /> Begriff
                    </button>
                  )}
                </div>
              </th>
              {doc.terms.map((term, colIdx) => (
                <th key={colIdx}>
                  <div className="cm-th-inner">
                    {mode === 'edit' ? (
                      <>
                        <input
                          className="cm-th-input"
                          aria-label={`Begriff ${colIdx + 1}`}
                          value={term}
                          onChange={(e) => updateTerm(colIdx, e.target.value)}
                          placeholder={`Begriff ${colIdx + 1}`}
                        />
                        {doc.terms.length > 2 && (
                          <button
                            type="button"
                            className="icon-btn"
                            style={{ width: 24, height: 24 }}
                            title="Begriff entfernen"
                            aria-label={`Begriff ${term} entfernen`}
                            onClick={() => removeTerm(colIdx)}
                          >
                            <IconTrash size={12} />
                          </button>
                        )}
                      </>
                    ) : (
                      <span style={{ padding: '4px 6px' }}>{term || `Begriff ${colIdx + 1}`}</span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {doc.rows.map((row) => (
              <tr key={row.id}>
                <td className="cm-crit-col">
                  {mode === 'edit' ? (
                    <div className="row-gap" style={{ gap: 4, alignItems: 'flex-start' }}>
                      <input
                        className="cm-th-input"
                        aria-label="Kriterium"
                        value={row.criterion}
                        onChange={(e) => updateCriterion(row.id, e.target.value)}
                        placeholder="z. B. Definition"
                      />
                      {doc.rows.length > 1 && (
                        <button
                          type="button"
                          className="icon-btn"
                          style={{ width: 24, height: 24, flexShrink: 0 }}
                          title="Zeile entfernen"
                          aria-label={`Zeile ${row.criterion} entfernen`}
                          onClick={() => removeRow(row.id)}
                        >
                          <IconTrash size={12} />
                        </button>
                      )}
                    </div>
                  ) : (
                    <strong style={{ fontSize: 13, color: 'var(--ink)' }}>{row.criterion || 'Kriterium'}</strong>
                  )}
                </td>

                {doc.terms.map((_, colIdx) => {
                  const val = row.cells[colIdx] ?? '';
                  const cellKey = `${row.id}:${colIdx}`;

                  if (mode === 'edit') {
                    return (
                      <td key={colIdx}>
                        <textarea
                          className="cm-cell-area"
                          aria-label={`${row.criterion || 'Kriterium'} für ${doc.terms[colIdx]}`}
                          value={val}
                          onChange={(e) => updateCell(row.id, colIdx, e.target.value)}
                          placeholder="Stichpunkte, Unterschied, Beispiel…"
                        />
                      </td>
                    );
                  }

                  // Test Mode rendering
                  if (!val.trim()) {
                    return (
                      <td key={colIdx}>
                        <span className="small muted">–</span>
                      </td>
                    );
                  }

                  const isMasked = Boolean(maskedKeys[cellKey]);
                  if (!isMasked) {
                    return (
                      <td key={colIdx}>
                        <div className="cm-cell-anchor">{val}</div>
                      </td>
                    );
                  }

                  const result = testResults[cellKey];
                  if (result && activeCellKey !== cellKey) {
                    return (
                      <td key={colIdx}>
                        <div className={`cm-cell-done ${result.status}`}>
                          <div className="row-between" style={{ gap: 4, marginBottom: 4 }}>
                            <strong style={{ fontSize: 11.5 }}>
                              {result.status === 'known' ? '✓ Gewusst' : '↻ Nochmal'}
                              {result.matchPercent !== undefined ? ` (${result.matchPercent}%)` : ''}
                            </strong>
                            <button
                              type="button"
                              className="btn ghost sm"
                              style={{ padding: '1px 5px', fontSize: 11 }}
                              onClick={() => {
                                setActiveCellKey(cellKey);
                                setTypedAnswer('');
                                setRevealedCheck(null);
                              }}
                            >
                              Erneut
                            </button>
                          </div>
                          <div>{val}</div>
                        </div>
                      </td>
                    );
                  }

                  if (activeCellKey === cellKey) {
                    const checked = revealedCheck?.key === cellKey ? revealedCheck : null;
                    return (
                      <td key={colIdx}>
                        <div className="cm-cell-test-box">
                          <textarea
                            className="textarea"
                            rows={2}
                            autoFocus
                            value={typedAnswer}
                            onChange={(e) => setTypedAnswer(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
                                e.preventDefault();
                                checkTypedCell(cellKey, val);
                              }
                            }}
                            placeholder="Deine Antwort eintippen (oder direkt aufdecken)…"
                            style={{ fontSize: 12.5 }}
                          />

                          {!checked ? (
                            <div className="row-gap" style={{ gap: 4, flexWrap: 'wrap' }}>
                              <button
                                type="button"
                                className="btn primary sm"
                                disabled={!typedAnswer.trim()}
                                onClick={() => checkTypedCell(cellKey, val)}
                              >
                                Prüfen
                              </button>
                              <button
                                type="button"
                                className="btn outline sm"
                                onClick={() => setRevealedCheck({ key: cellKey })}
                              >
                                <IconEye size={12} /> Aufdecken
                              </button>
                              <button
                                type="button"
                                className="btn ghost sm"
                                onClick={() => {
                                  setActiveCellKey(null);
                                  setTypedAnswer('');
                                }}
                              >
                                Abbrechen
                              </button>
                            </div>
                          ) : (
                            <>
                              {checked.matchPercent !== undefined && checked.verdict && (
                                <div className="row-gap" style={{ gap: 6, flexWrap: 'wrap' }}>
                                  <span className={`cm-match-pill ${checked.verdict}`}>
                                    Abgleich: {checked.matchPercent}%
                                  </span>
                                  {checked.missedTerms && checked.missedTerms.length > 0 && (
                                    <span className="small muted">
                                      Fehlt u. a.: {checked.missedTerms.slice(0, 3).join(', ')}
                                    </span>
                                  )}
                                </div>
                              )}
                              <div
                                style={{
                                  padding: '6px 8px',
                                  borderRadius: 6,
                                  background: 'var(--surface)',
                                  border: '1px solid var(--border)',
                                  fontSize: 12.5,
                                }}
                              >
                                <div className="small muted" style={{ fontWeight: 700, marginBottom: 2 }}>
                                  Lösung:
                                </div>
                                {val}
                              </div>
                              <div className="row-gap" style={{ gap: 6 }}>
                                <button
                                  type="button"
                                  className="btn primary sm"
                                  onClick={() => markCellResult(cellKey, 'known')}
                                >
                                  <IconCheck size={12} /> Gewusst
                                </button>
                                <button
                                  type="button"
                                  className="btn danger sm"
                                  onClick={() => markCellResult(cellKey, 'retry')}
                                >
                                  Nochmal
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </td>
                    );
                  }

                  return (
                    <td key={colIdx}>
                      <button
                        type="button"
                        className="cm-hidden-btn"
                        onClick={() => {
                          setActiveCellKey(cellKey);
                          setTypedAnswer('');
                          setRevealedCheck(null);
                        }}
                      >
                        <IconEye size={14} /> Klicken zum Testen
                      </button>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Row / Quick Criterion Chips in Edit Mode */}
      {mode === 'edit' && (
        <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
          <div className="row-gap" style={{ gap: 6, flexWrap: 'wrap' }}>
            <button type="button" className="btn outline sm" onClick={() => addRow('')}>
              <IconPlus size={13} /> Kriterium hinzufügen
            </button>
            {QUICK_CRITERIA.filter((c) => !doc.rows.some((r) => r.criterion.toLowerCase() === c.toLowerCase())).map((c) => (
              <button key={c} type="button" className="cm-chip" onClick={() => addRow(c)}>
                + {c}
              </button>
            ))}
          </div>
          <span className="small muted">
            {doc.terms.length}/5 Begriffe · {doc.rows.length} Kriterien
          </span>
        </div>
      )}
    </Modal>
  );
}
