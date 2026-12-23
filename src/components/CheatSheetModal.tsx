import { useMemo, useState } from 'react';
import {
  collectCheatSheetBlocks,
  estimateCheatSheetPages,
  isProblemCard,
  printCheatSheet,
  type CheatSheetBlock,
} from '../lib/cheatSheet';
import { useData } from '../lib/store';
import { notify } from '../lib/undo';
import { truncate, uid } from '../lib/util';
import {
  IconArrowDown,
  IconArrowUp,
  IconCheck,
  IconDoc,
  IconDownload,
  IconNote,
  IconPlus,
  IconSparkle,
  IconTrash,
} from './Icons';
import { Markdown } from './Markdown';
import { Modal } from './Modal';

export type CheatSheetModalProps = {
  initialDeckId?: string;
  initialCourseId?: string;
  initialSkillId?: string;
  onClose: () => void;
};

type SourceTab = 'decks' | 'skills' | 'notes';

const MODAL_CSS = `
.modal.cs-modal {
  width: min(1160px, 95vw);
  max-height: calc(100vh - 28px);
}
.cs-modal .modal-body {
  padding: 14px 18px;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.cs-layout {
  display: grid;
  grid-template-columns: minmax(320px, 400px) minmax(0, 1fr);
  gap: 16px;
  min-height: 0;
  height: min(72vh, 720px);
}
@media (max-width: 860px) {
  .cs-layout {
    grid-template-columns: 1fr;
    height: auto;
    max-height: 74vh;
    overflow-y: auto;
  }
}
.cs-sidebar {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
  overflow-y: auto;
  padding-right: 4px;
}
.cs-section {
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  padding: 10px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.cs-section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 12px;
  font-weight: 700;
  color: var(--ink);
}
.cs-tabs {
  display: flex;
  gap: 4px;
}
.cs-tab-btn {
  flex: 1;
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--muted);
  border-radius: var(--r-sm);
  padding: 5px 8px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.cs-tab-btn.active {
  background: var(--primary-soft);
  border-color: var(--primary);
  color: var(--primary-ink);
}
.cs-source-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 146px;
  overflow-y: auto;
}
.cs-source-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 5px 8px;
  border-radius: var(--r-sm);
  background: var(--surface);
  border: 1px solid transparent;
  cursor: pointer;
  font-size: 12.5px;
}
.cs-source-item.selected {
  border-color: var(--primary);
  background: var(--tint);
}
.cs-source-item input { margin: 0; accent-color: var(--primary); }
.cs-source-meta {
  margin-left: auto;
  font-size: 11px;
  color: var(--muted);
  white-space: nowrap;
}
.cs-block-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.cs-block-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 7px 8px;
  border-radius: var(--r-sm);
  border: 1px solid var(--border);
  background: var(--surface);
  transition: opacity 0.12s;
}
.cs-block-row.is-off { opacity: 0.52; }
.cs-block-row input[type="checkbox"] {
  margin-top: 2px;
  accent-color: var(--primary);
}
.cs-block-info {
  flex: 1;
  min-width: 0;
}
.cs-block-title {
  font-size: 12.5px;
  font-weight: 700;
  color: var(--ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cs-block-snippet {
  font-size: 11.5px;
  color: var(--muted);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.cs-pill {
  display: inline-block;
  font-size: 10.5px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 999px;
  background: var(--primary-soft);
  color: var(--primary-ink);
  margin-right: 4px;
}
.cs-pill.src-skill { background: #e8e9fd; color: #3730a3; }
.cs-pill.src-note { background: var(--warn-soft); color: var(--warn-ink); }
.cs-pill.src-custom { background: #f3e8ff; color: #6b21a8; }
.cs-row-actions {
  display: flex;
  align-items: center;
  gap: 2px;
  flex-shrink: 0;
}
.cs-mini-btn {
  border: 1px solid var(--border);
  background: var(--surface);
  color: var(--text);
  border-radius: 5px;
  width: 24px;
  height: 24px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  padding: 0;
}
.cs-mini-btn:hover:not(:disabled) {
  border-color: var(--primary);
  color: var(--primary);
}
.cs-mini-btn:disabled { opacity: 0.35; cursor: default; }
.cs-preview-pane {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 0;
}
.cs-toolbar {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 8px 10px;
  border-radius: var(--r-md);
  background: var(--surface-2);
  border: 1px solid var(--border);
}
.cs-tool-group {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.cs-seg {
  display: inline-flex;
  border: 1px solid var(--border);
  border-radius: var(--r-sm);
  overflow: hidden;
  background: var(--surface);
}
.cs-seg button {
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 4px 9px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}
.cs-seg button.active {
  background: var(--primary);
  color: #fff;
}
.cs-fit-badge {
  font-size: 12px;
  font-weight: 700;
  padding: 4px 10px;
  border-radius: 999px;
  background: var(--ok-soft);
  color: var(--ok-ink);
  white-space: nowrap;
}
.cs-fit-badge.multi {
  background: var(--warn-soft);
  color: var(--warn-ink);
}
.cs-fit-badge.empty {
  background: var(--surface);
  color: var(--muted);
  border: 1px solid var(--border);
}
.cs-paper-wrap {
  flex: 1;
  min-height: 0;
  overflow: auto;
  background: var(--surface-2);
  border: 1px solid var(--border);
  border-radius: var(--r-md);
  padding: 16px;
  display: flex;
  justify-content: center;
  align-items: flex-start;
}
.cs-a4-paper {
  width: 100%;
  max-width: 680px;
  min-height: 540px;
  background: #ffffff;
  color: #162221;
  border-radius: 4px;
  box-shadow: 0 8px 26px rgba(15, 23, 42, 0.14);
  padding: 20px 22px;
  line-height: 1.35;
}
.cs-a4-paper.sz-compact { font-size: 10.5px; line-height: 1.26; }
.cs-a4-paper.sz-normal { font-size: 12px; line-height: 1.38; }
.cs-a4-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 8px;
  border-bottom: 2px solid #09817e;
  padding-bottom: 6px;
  margin-bottom: 10px;
}
.cs-a4-head h4 {
  margin: 0;
  font-size: 1.25em;
  color: #055654;
}
.cs-a4-head small {
  color: #526765;
  font-size: 0.85em;
}
.cs-a4-cols {
  column-gap: 14px;
  column-rule: 1px solid #e2eae9;
}
.cs-a4-cols.cols-2 { column-count: 2; }
.cs-a4-cols.cols-3 { column-count: 3; }
@media (max-width: 580px) {
  .cs-a4-cols.cols-3 { column-count: 2; }
}
.cs-a4-card {
  break-inside: avoid;
  page-break-inside: avoid;
  margin-bottom: 8px;
  padding: 6px 8px;
  border-radius: 4px;
  border: 1px solid #d9e4e3;
  background: #ffffff;
}
.cs-a4-paper.accent-on .cs-a4-card.src-card { border-left: 3px solid #09817e; background: #f5fbfb; }
.cs-a4-paper.accent-on .cs-a4-card.src-skill { border-left: 3px solid #4f46e5; background: #f7f7fe; }
.cs-a4-paper.accent-on .cs-a4-card.src-note { border-left: 3px solid #c27803; background: #fffbf2; }
.cs-a4-paper.accent-on .cs-a4-card.src-custom { border-left: 3px solid #9333ea; background: #faf5ff; }
.cs-a4-card-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 4px;
  margin-bottom: 3px;
}
.cs-a4-card-title {
  font-weight: 700;
  color: #0f2928;
  font-size: 1.04em;
  line-height: 1.25;
}
.cs-a4-card-badge {
  font-size: 0.78em;
  font-weight: 700;
  padding: 1px 5px;
  border-radius: 999px;
  background: #e6f4f3;
  color: #055654;
  white-space: nowrap;
  flex-shrink: 0;
}
.cs-a4-card.src-skill .cs-a4-card-badge { background: #e8e9fd; color: #3730a3; }
.cs-a4-card.src-note .cs-a4-card-badge { background: #fef3c7; color: #92400e; }
.cs-a4-card.src-custom .cs-a4-card-badge { background: #f3e8ff; color: #6b21a8; }
.cs-a4-card-body { color: #1f2e2d; }
.cs-a4-card-body .md p { margin: 0 0 3px; }
.cs-a4-card-body .md p:last-child { margin-bottom: 0; }
.cs-a4-card-body .md ul,
.cs-a4-card-body .md ol { margin: 2px 0 4px; padding-left: 14px; }
.cs-a4-card-body .md li { margin: 1px 0; }
.cs-a4-card-body .md h2,
.cs-a4-card-body .md h3,
.cs-a4-card-body .md h4 { margin: 3px 0 2px; font-size: 1em; color: #055654; }
.cs-a4-card-body .md blockquote {
  margin: 2px 0;
  padding-left: 6px;
  border-left: 2px solid #09817e;
  color: #32504e;
}
.cs-a4-card-body code {
  background: #eef3f2;
  color: #162221;
  padding: 0 3px;
  border-radius: 3px;
}
.cs-custom-form {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 8px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--r-sm);
}
`;

export function CheatSheetModal({
  initialDeckId,
  initialCourseId,
  initialSkillId,
  onClose,
}: CheatSheetModalProps) {
  const data = useData();
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived), [data.decks]);
  const skills = data.skills ?? [];
  const courseNotes = data.courseNotes ?? [];
  const scratchNotes = data.scratchNotes ?? [];

  const initialCourse = useMemo(
    () => (initialCourseId ? data.courses.find((c) => c.id === initialCourseId) : undefined),
    [data.courses, initialCourseId],
  );

  // Determine sensible default selections from props
  const [selectedDeckIds, setSelectedDeckIds] = useState<string[]>(() => {
    if (initialDeckId && activeDecks.some((d) => d.id === initialDeckId)) return [initialDeckId];
    if (initialCourseId) return activeDecks.filter((d) => d.courseId === initialCourseId).map((d) => d.id);
    if (!initialSkillId && activeDecks.length) return [activeDecks[0].id];
    return [];
  });

  const [selectedSkillIds, setSelectedSkillIds] = useState<string[]>(() => {
    if (initialSkillId && skills.some((s) => s.id === initialSkillId)) return [initialSkillId];
    if (initialCourseId) return skills.filter((s) => s.courseId === initialCourseId).map((s) => s.id);
    return [];
  });

  const [selectedNoteIds, setSelectedNoteIds] = useState<string[]>(() => {
    if (initialCourseId) {
      const cIds = courseNotes.filter((n) => n.courseId === initialCourseId).map((n) => n.id);
      const sIds = scratchNotes.filter((n) => n.courseId === initialCourseId).map((n) => n.id);
      return [...cIds, ...sIds];
    }
    return [];
  });

  const [sourceTab, setSourceTab] = useState<SourceTab>(() => {
    if (initialSkillId && !initialDeckId) return 'skills';
    return 'decks';
  });

  // Auto-default problemCardsOnly: true if at least one problem card exists in initial selection, else false
  const [problemCardsOnly, setProblemCardsOnly] = useState<boolean>(() => {
    const initDecks = activeDecks.filter((d) =>
      initialDeckId ? d.id === initialDeckId : initialCourseId ? d.courseId === initialCourseId : activeDecks[0]?.id === d.id,
    );
    const hasProblem = initDecks.some((d) => d.cards.some(isProblemCard));
    return hasProblem;
  });

  const [title, setTitle] = useState<string>(() => {
    if (initialDeckId) {
      const d = activeDecks.find((x) => x.id === initialDeckId);
      if (d) return `${d.name} – Spickzettel`;
    }
    if (initialSkillId) {
      const s = skills.find((x) => x.id === initialSkillId);
      if (s) return `${s.title} – Spickzettel`;
    }
    if (initialCourse) return `${initialCourse.name} – Spickzettel`;
    return 'Prüfungs-Spickzettel';
  });

  const [columns, setColumns] = useState<2 | 3>(2);
  const [fontSize, setFontSize] = useState<'compact' | 'normal'>('compact');
  const [accentBoxes, setAccentBoxes] = useState(true);
  const [printing, setPrinting] = useState(false);

  // User customization state: disabled IDs, custom blocks, and explicit manual order
  const [disabledIds, setDisabledIds] = useState<Record<string, boolean>>({});
  const [customBlocks, setCustomBlocks] = useState<CheatSheetBlock[]>([]);
  const [orderIds, setOrderIds] = useState<string[]>([]);

  // Inline custom block form
  const [addingCustom, setAddingCustom] = useState(false);
  const [customTitle, setCustomTitle] = useState('');
  const [customBody, setCustomBody] = useState('');
  const [customBadge, setCustomBadge] = useState('Eigener Merksatz');

  // Collect source blocks
  const collectedBlocks = useMemo(
    () =>
      collectCheatSheetBlocks({
        decks: activeDecks,
        skills,
        notes: courseNotes,
        scratchNotes,
        deckIds: selectedDeckIds,
        skillIds: selectedSkillIds,
        noteIds: selectedNoteIds,
        problemCardsOnly,
      }),
    [activeDecks, skills, courseNotes, scratchNotes, selectedDeckIds, selectedSkillIds, selectedNoteIds, problemCardsOnly],
  );

  // Merge collected + custom blocks honoring manual order
  const allBlocks = useMemo(() => {
    const merged = [...customBlocks, ...collectedBlocks];
    if (!orderIds.length) return merged;
    const rank = new Map<string, number>();
    orderIds.forEach((id, idx) => rank.set(id, idx));
    return [...merged].sort((a, b) => {
      const ra = rank.get(a.id);
      const rb = rank.get(b.id);
      if (ra !== undefined && rb !== undefined) return ra - rb;
      if (ra !== undefined) return -1;
      if (rb !== undefined) return 1;
      return 0;
    });
  }, [customBlocks, collectedBlocks, orderIds]);

  const activeBlocks = useMemo(
    () => allBlocks.filter((b) => !disabledIds[b.id]),
    [allBlocks, disabledIds],
  );

  const estimate = useMemo(
    () => estimateCheatSheetPages(activeBlocks, { columns, fontSize }),
    [activeBlocks, columns, fontSize],
  );

  const selectedDeckCardStats = useMemo(() => {
    const sel = activeDecks.filter((d) => selectedDeckIds.includes(d.id));
    let total = 0;
    let problem = 0;
    for (const d of sel) {
      for (const c of d.cards) {
        if (c.suspended) continue;
        total++;
        if (isProblemCard(c)) problem++;
      }
    }
    return { total, problem };
  }, [activeDecks, selectedDeckIds]);

  const toggleId = (list: string[], id: string, setter: (next: string[]) => void) => {
    setter(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= allBlocks.length) return;
    const ids = allBlocks.map((b) => b.id);
    const tmp = ids[idx];
    ids[idx] = ids[target];
    ids[target] = tmp;
    setOrderIds(ids);
  };

  const addCustomBlock = () => {
    const t = customTitle.trim();
    const b = customBody.trim();
    if (!t && !b) return;
    const block: CheatSheetBlock = {
      id: `custom:${uid()}`,
      title: t || 'Kurzblock',
      body: b || t,
      source: 'custom',
      badge: customBadge.trim() || 'Eigener Block',
      priority: 120,
    };
    setCustomBlocks((prev) => [block, ...prev]);
    setOrderIds((prev) => (prev.length ? [block.id, ...prev] : []));
    setCustomTitle('');
    setCustomBody('');
    setAddingCustom(false);
    notify('Kurzblock zum Spickzettel hinzugefügt');
  };

  const removeCustomBlock = (id: string) => {
    setCustomBlocks((prev) => prev.filter((b) => b.id !== id));
    setOrderIds((prev) => prev.filter((x) => x !== id));
  };

  const handlePrint = async () => {
    if (!activeBlocks.length || printing) return;
    setPrinting(true);
    try {
      await printCheatSheet(activeBlocks, {
        title: title.trim() || 'Merkora A4-Spickzettel',
        columns,
        fontSize,
        accentBoxes,
      });
      notify('A4-Spickzettel zum Drucken / PDF-Speichern geöffnet');
    } catch {
      notify('Druckansicht konnte nicht geöffnet werden');
    } finally {
      setPrinting(false);
    }
  };

  const allNotesList = useMemo(
    () => [
      ...courseNotes.map((n) => ({ id: n.id, title: n.title || 'Kurs-Notiz', kind: n.mode === 'cornell' ? 'Cornell' : 'Notiz' })),
      ...scratchNotes
        .filter((n) => n.body.trim().length > 0)
        .map((n) => ({ id: n.id, title: n.title.trim() || 'Notizblock', kind: 'Notizblock' })),
    ],
    [courseNotes, scratchNotes],
  );

  return (
    <Modal
      wide
      title="A4-Spickzettel-Composer"
      onClose={onClose}
      className="cs-modal"
      footer={
        <>
          <span className="small muted" style={{ marginRight: 'auto' }}>
            {activeBlocks.length} von {allBlocks.length} Blöcken aktiv · {estimate.label}
          </span>
          <button type="button" className="btn ghost" onClick={onClose}>
            Schließen
          </button>
          <button
            type="button"
            className="btn primary"
            onClick={handlePrint}
            disabled={!activeBlocks.length || printing}
          >
            <IconDownload size={15} /> {printing ? 'Bereite PDF vor…' : 'Als PDF / Drucken'}
          </button>
        </>
      }
    >
      <style>{MODAL_CSS}</style>
      <div className="cs-layout">
        {/* LEFT PANE: Sources, filter, block ordering & custom block */}
        <div className="cs-sidebar">
          <div className="cs-section">
            <label className="field-label" htmlFor="cs-doc-title" style={{ margin: 0 }}>
              Titel des A4-Spickzettels
            </label>
            <input
              id="cs-doc-title"
              className="input"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z. B. Statistik I – Formeln & Fallen"
            />
          </div>

          <div className="cs-section">
            <div className="cs-section-head">
              <span>Quellen auswählen</span>
              <span className="small muted">
                {selectedDeckIds.length + selectedSkillIds.length + selectedNoteIds.length} aktiv
              </span>
            </div>
            <div className="cs-tabs" role="tablist" aria-label="Spickzettel-Quellen">
              <button
                type="button"
                role="tab"
                aria-selected={sourceTab === 'decks'}
                className={`cs-tab-btn${sourceTab === 'decks' ? ' active' : ''}`}
                onClick={() => setSourceTab('decks')}
              >
                Decks ({selectedDeckIds.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceTab === 'skills'}
                className={`cs-tab-btn${sourceTab === 'skills' ? ' active' : ''}`}
                onClick={() => setSourceTab('skills')}
              >
                Skills ({selectedSkillIds.length})
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={sourceTab === 'notes'}
                className={`cs-tab-btn${sourceTab === 'notes' ? ' active' : ''}`}
                onClick={() => setSourceTab('notes')}
              >
                Notizen ({selectedNoteIds.length})
              </button>
            </div>

            {sourceTab === 'decks' && (
              <>
                <div className="row-between" style={{ gap: 6, flexWrap: 'wrap' }}>
                  <div className="cs-seg" role="group" aria-label="Karten-Filter">
                    <button
                      type="button"
                      className={problemCardsOnly ? 'active' : ''}
                      onClick={() => setProblemCardsOnly(true)}
                    >
                      Nur Problemkarten ({selectedDeckCardStats.problem})
                    </button>
                    <button
                      type="button"
                      className={!problemCardsOnly ? 'active' : ''}
                      onClick={() => setProblemCardsOnly(false)}
                    >
                      Alle ({selectedDeckCardStats.total})
                    </button>
                  </div>
                </div>
                {problemCardsOnly && selectedDeckIds.length > 0 && selectedDeckCardStats.problem === 0 && selectedDeckCardStats.total > 0 && (
                  <p className="small muted" style={{ margin: 0 }}>
                    Keine FSRS-Problemkarten in der Auswahl – wechsle auf „Alle“, um alle {selectedDeckCardStats.total} Karten einzubeziehen.
                  </p>
                )}
                <div className="cs-source-list">
                  {activeDecks.length === 0 ? (
                    <p className="small muted" style={{ margin: 4 }}>Noch keine Decks vorhanden.</p>
                  ) : (
                    activeDecks.map((d) => {
                      const checked = selectedDeckIds.includes(d.id);
                      const probs = d.cards.filter(isProblemCard).length;
                      return (
                        <label key={d.id} className={`cs-source-item${checked ? ' selected' : ''}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleId(selectedDeckIds, d.id, setSelectedDeckIds)}
                          />
                          <span className="ellipsis-line">{d.name}</span>
                          <span className="cs-source-meta">
                            {probs > 0 ? `${probs} schwer · ` : ''}
                            {d.cards.length} K.
                          </span>
                        </label>
                      );
                    })
                  )}
                </div>
              </>
            )}

            {sourceTab === 'skills' && (
              <div className="cs-source-list">
                {skills.length === 0 ? (
                  <p className="small muted" style={{ margin: 4 }}>Noch keine Skills vorhanden.</p>
                ) : (
                  skills.map((sk) => {
                    const checked = selectedSkillIds.includes(sk.id);
                    const sheetCount = sk.stages.filter((st) => st.sheet?.trim()).length;
                    return (
                      <label key={sk.id} className={`cs-source-item${checked ? ' selected' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleId(selectedSkillIds, sk.id, setSelectedSkillIds)}
                        />
                        <span className="ellipsis-line">{sk.title}</span>
                        <span className="cs-source-meta">
                          {sheetCount > 0 ? `${sheetCount} Spickz.` : `${sk.stages.length} Stufen`}
                        </span>
                      </label>
                    );
                  })
                )}
              </div>
            )}

            {sourceTab === 'notes' && (
              <div className="cs-source-list">
                {allNotesList.length === 0 ? (
                  <p className="small muted" style={{ margin: 4 }}>Noch keine Kurs- oder Notizblock-Notizen vorhanden.</p>
                ) : (
                  allNotesList.map((n) => {
                    const checked = selectedNoteIds.includes(n.id);
                    return (
                      <label key={n.id} className={`cs-source-item${checked ? ' selected' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => toggleId(selectedNoteIds, n.id, setSelectedNoteIds)}
                        />
                        <span className="ellipsis-line">{n.title}</span>
                        <span className="cs-source-meta">{n.kind}</span>
                      </label>
                    );
                  })
                )}
              </div>
            )}
          </div>

          <div className="cs-section">
            <div className="cs-section-head">
              <span>Blöcke ({activeBlocks.length}/{allBlocks.length})</span>
              <div className="row-gap" style={{ gap: 4 }}>
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ padding: '2px 6px', fontSize: 11.5 }}
                  onClick={() => setDisabledIds({})}
                  disabled={activeBlocks.length === allBlocks.length}
                >
                  Alle an
                </button>
                <button
                  type="button"
                  className="btn ghost sm"
                  style={{ padding: '2px 6px', fontSize: 11.5 }}
                  onClick={() => {
                    const next: Record<string, boolean> = {};
                    allBlocks.forEach((b) => (next[b.id] = true));
                    setDisabledIds(next);
                  }}
                  disabled={activeBlocks.length === 0}
                >
                  Alle aus
                </button>
                <button
                  type="button"
                  className="btn outline sm"
                  style={{ padding: '2px 7px', fontSize: 11.5 }}
                  onClick={() => setAddingCustom((v) => !v)}
                >
                  <IconPlus size={12} /> Eigener Block
                </button>
              </div>
            </div>

            {addingCustom && (
              <div className="cs-custom-form">
                <input
                  className="input"
                  value={customTitle}
                  onChange={(e) => setCustomTitle(e.target.value)}
                  placeholder="Überschrift (z. B. Satz von Bayes)"
                />
                <textarea
                  className="textarea"
                  rows={3}
                  value={customBody}
                  onChange={(e) => setCustomBody(e.target.value)}
                  placeholder="Inhalt mit **Fett**, Listen oder LaTeX ($P(A|B) = \frac{P(B|A)P(A)}{P(B)}$)…"
                />
                <div className="row-between" style={{ gap: 6 }}>
                  <input
                    className="input"
                    style={{ maxWidth: 160, fontSize: 12 }}
                    value={customBadge}
                    onChange={(e) => setCustomBadge(e.target.value)}
                    placeholder="Badge"
                  />
                  <div className="row-gap" style={{ gap: 4 }}>
                    <button type="button" className="btn ghost sm" onClick={() => setAddingCustom(false)}>
                      Abbrechen
                    </button>
                    <button
                      type="button"
                      className="btn primary sm"
                      onClick={addCustomBlock}
                      disabled={!customTitle.trim() && !customBody.trim()}
                    >
                      <IconCheck size={12} /> Hinzufügen
                    </button>
                  </div>
                </div>
              </div>
            )}

            <div className="cs-block-list">
              {allBlocks.length === 0 ? (
                <p className="small muted" style={{ margin: '4px 0' }}>
                  Wähle links Decks, Skills oder Notizen aus oder füge einen eigenen Kurzblock hinzu.
                </p>
              ) : (
                allBlocks.map((b, idx) => {
                  const enabled = !disabledIds[b.id];
                  return (
                    <div key={b.id} className={`cs-block-row${enabled ? '' : ' is-off'}`}>
                      <input
                        type="checkbox"
                        checked={enabled}
                        aria-label={`Block ${b.title} einschalten`}
                        onChange={() =>
                          setDisabledIds((prev) => ({
                            ...prev,
                            [b.id]: !prev[b.id],
                          }))
                        }
                      />
                      <div className="cs-block-info">
                        <div className="cs-block-title" title={b.title}>
                          {b.badge && <span className={`cs-pill src-${b.source}`}>{b.badge}</span>}
                          {b.title}
                        </div>
                        <div className="cs-block-snippet">
                          {truncate(b.body.replace(/\s+/g, ' '), 72)}
                        </div>
                      </div>
                      <div className="cs-row-actions">
                        <button
                          type="button"
                          className="cs-mini-btn"
                          title="Nach oben"
                          aria-label="Nach oben"
                          disabled={idx === 0}
                          onClick={() => moveBlock(idx, -1)}
                        >
                          <IconArrowUp size={12} />
                        </button>
                        <button
                          type="button"
                          className="cs-mini-btn"
                          title="Nach unten"
                          aria-label="Nach unten"
                          disabled={idx === allBlocks.length - 1}
                          onClick={() => moveBlock(idx, 1)}
                        >
                          <IconArrowDown size={12} />
                        </button>
                        {b.source === 'custom' && (
                          <button
                            type="button"
                            className="cs-mini-btn"
                            title="Entfernen"
                            aria-label="Eigenen Block entfernen"
                            onClick={() => removeCustomBlock(b.id)}
                          >
                            <IconTrash size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT PANE: Live A4 Preview */}
        <div className="cs-preview-pane">
          <div className="cs-toolbar">
            <div className="cs-tool-group">
              <div className="cs-seg" role="group" aria-label="Spaltenanzahl">
                <button type="button" className={columns === 2 ? 'active' : ''} onClick={() => setColumns(2)}>
                  2 Spalten
                </button>
                <button type="button" className={columns === 3 ? 'active' : ''} onClick={() => setColumns(3)}>
                  3 Spalten
                </button>
              </div>
              <div className="cs-seg" role="group" aria-label="Schriftgröße">
                <button type="button" className={fontSize === 'compact' ? 'active' : ''} onClick={() => setFontSize('compact')}>
                  Kompakt
                </button>
                <button type="button" className={fontSize === 'normal' ? 'active' : ''} onClick={() => setFontSize('normal')}>
                  Normal
                </button>
              </div>
              <label className="row-gap" style={{ gap: 5, fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={accentBoxes}
                  onChange={(e) => setAccentBoxes(e.target.checked)}
                  style={{ accentColor: 'var(--primary)', margin: 0 }}
                />
                Akzent-Boxen
              </label>
            </div>
            <span
              className={`cs-fit-badge${estimate.pages === 0 ? ' empty' : estimate.pages > 1 ? ' multi' : ''}`}
              title={`${estimate.charCount} Zeichen in ${estimate.blockCount} Blöcken`}
            >
              {estimate.label}
            </span>
          </div>

          <div className="cs-paper-wrap">
            <div className={`cs-a4-paper sz-${fontSize}${accentBoxes ? ' accent-on' : ''}`}>
              <div className="cs-a4-head">
                <h4>{title.trim() || 'Merkora A4-Spickzettel'}</h4>
                <small>
                  {activeBlocks.length} {activeBlocks.length === 1 ? 'Block' : 'Blöcke'} · {columns} Spalten
                </small>
              </div>

              {activeBlocks.length === 0 ? (
                <div style={{ textAlign: 'center', padding: '54px 18px', color: '#526765' }}>
                  <IconDoc size={28} />
                  <p style={{ margin: '8px 0 4px', fontWeight: 700, color: '#162221' }}>
                    Dein A4-Spickzettel ist noch leer
                  </p>
                  <p style={{ margin: 0, fontSize: 12 }}>
                    Aktiviere links Decks (bevorzugt FSRS-Problemkarten), Skill-Spickzettel, Kurs-Notizen oder erstelle einen eigenen Kurzblock.
                  </p>
                </div>
              ) : (
                <div className={`cs-a4-cols cols-${columns}`}>
                  {activeBlocks.map((b) => (
                    <article key={b.id} className={`cs-a4-card src-${b.source}`}>
                      <div className="cs-a4-card-head">
                        <span className="cs-a4-card-title">{b.title}</span>
                        {b.badge && <span className="cs-a4-card-badge">{b.badge}</span>}
                      </div>
                      <div className="cs-a4-card-body">
                        <Markdown text={b.body} />
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="row-between" style={{ gap: 8, fontSize: 11.5, color: 'var(--muted)' }}>
            <span>
              <IconSparkle size={12} /> Formeln ($…$, $$…$$) und Markdown werden im PDF mit KaTeX gesetzt.
            </span>
            <span>
              <IconNote size={12} /> Druckformat: A4 Hochformat · 10 mm Rand
            </span>
          </div>
        </div>
      </div>
    </Modal>
  );
}
