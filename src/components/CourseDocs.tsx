import { Suspense, lazy, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { aiConfig, hasKey, LANG_RULE, streamSystemChat } from '../lib/ai';
import { applyAiPreset, findMatchingPreset, presetSubtitle, useAiPresets } from '../lib/aiPresets';
import type { CardDensity } from '../lib/cardCount';
import { chunkLimitFor, splitMaterial } from '../lib/chunks';
import { estimate } from '../lib/costs';
import { combineMaterialsText, fileSize, stemOfName, unifiedCourseMaterials, type ModuleMaterialItem } from '../lib/courseDocs';
import { addCourseTextNote, linkExistingFilesToDeck, materialAsDeckFile, removeDeckFile, resolveMaterialItemsText, uploadCourseFiles } from '../lib/deckFiles';
import { dismissAutoSyncFiles } from '../lib/localFolders';
import { FILE_KIND_LABEL, fileKind } from '../lib/fileKind';
import { importHomeworkFile } from '../lib/homeworkImport';
import { pushToast, startCardJobs } from '../lib/jobs';
import { markdownSpeech } from '../lib/speechText';
import { notify } from '../lib/undo';
import { useHomeworkDocs } from '../lib/useHomework';
import {
  addCourseNote,
  addDeck,
  deckUrl,
  getState,
  removeCourseMaterial,
  setSettings,
  updateDeck,
  useData,
  useStore,
  type ChatMsg,
  type Course,
  type DeckFile,
} from '../lib/store';
import { CostHint } from './CostHint';
import { CreateWithAI } from './CreateWithAI';
import { FileViewer } from './FileViewer';
import {
  IconCards,
  IconChat,
  IconCheck,
  IconChevronDown,
  IconClose,
  IconCopy,
  IconDoc,
  IconImage,
  IconMic,
  IconNote,
  IconPlay,
  IconPlus,
  IconRefresh,
  IconSend,
  IconSparkle,
  IconStop,
  IconTimer,
  IconTrash,
  IconUpload,
} from './Icons';
import { LocalFoldersPanel } from './LocalFoldersPanel';
import { Markdown } from './Markdown';
import { Mascot, PipFace } from './Mascot';
import { Modal } from './Modal';
import { NoKeyNotice } from './NoKey';
import { PortalMenu } from './PortalMenu';
import { SpeakButton } from './SpeakButton';
import { StartSkillModal } from './StartSkillModal';
import { useChatWidth } from './useChatWidth';
import { useFocusTrap } from './useFocusTrap';

const WebImportModal = lazy(() => import('./WebImportModal').then((m) => ({ default: m.WebImportModal })));
const PhotoScannerModal = lazy(() => import('./PhotoScannerModal').then((m) => ({ default: m.PhotoScannerModal })));
const LectureRecorderModal = lazy(() => import('./LectureRecorderModal').then((m) => ({ default: m.LectureRecorderModal })));

/**
 * Modul-Materialbox: upload PDFs, PowerPoints, Word docs or notes once into a course/module,
 * then separately create Flashcard Decks OR a Skill from any selected subset without re-uploading.
 */
export function CourseDocs({ course }: { course: Course }) {
  const data = useData();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { persist: persistHomework } = useHomeworkDocs();
  const fileRef = useRef<HTMLInputElement>(null);

  const items = useMemo(() => unifiedCourseMaterials(course, data.decks), [course, data.decks]);
  const [selected, setSelected] = useState<string[]>([]);
  const [dragOver, setDragOver] = useState(false);
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [addingNote, setAddingNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteText, setNoteText] = useState('');

  const [openFile, setOpenFile] = useState<{ file: DeckFile; deckId?: string; initialPage?: number } | null>(null);

  const jumpDocKey = searchParams.get('docKey');
  const jumpPage = Number(searchParams.get('page') ?? 0) || undefined;
  useEffect(() => {
    if (!jumpDocKey) return;
    const hit = items.find((it) => it.key === jumpDocKey) ?? items.find((it) => it.name.toLowerCase().includes(jumpDocKey.toLowerCase()));
    const df = hit ? materialAsDeckFile(hit) : null;
    if (hit && df) {
      setOpenFile({ file: df, deckId: hit.deckId, initialPage: jumpPage });
    }
    const next = new URLSearchParams(searchParams);
    next.delete('docKey');
    next.delete('page');
    setSearchParams(next, { replace: true });
  }, [jumpDocKey, jumpPage, items, searchParams, setSearchParams]);
  const [aiDeckItems, setAiDeckItems] = useState<ModuleMaterialItem[] | null>(null);
  const [deckChoice, setDeckChoice] = useState<ModuleMaterialItem[] | null>(null);
  const [skillItems, setSkillItems] = useState<ModuleMaterialItem[] | null>(null);
  const [pipItems, setPipItems] = useState<ModuleMaterialItem[] | null>(null);
  const [webOpen, setWebOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [recOpen, setRecOpen] = useState(false);

  const validKeys = useMemo(() => new Set(items.map((x) => x.key)), [items]);
  const pickedKeys = selected.filter((k) => validKeys.has(k));
  const picked = items.filter((x) => pickedKeys.includes(x.key));
  const allPicked = items.length > 0 && pickedKeys.length === items.length;

  const toggleKey = (key: string) => {
    setSelected((cur) => (cur.includes(key) ? cur.filter((x) => x !== key) : [...cur, key]));
  };

  const toggleAll = () => {
    setSelected(allPicked ? [] : items.map((x) => x.key));
  };

  const handleFiles = async (list: FileList | File[] | null) => {
    const all = Array.from(list ?? []);
    if (!all.length) return;
    setError('');
    setBusy(all.length > 1 ? `1 von ${all.length} Dateien wird gelesen …` : 'Datei wird gelesen …');
    try {
      const res = await uploadCourseFiles(course.id, all, (i, total, _name, detail) => {
        const prefix = total > 1 ? `(${i + 1}/${total}) ` : '';
        setBusy(detail ? `${prefix}${detail}` : total > 1 ? `Datei ${i + 1} von ${total} wird gelesen …` : 'Datei wird gelesen …');
      });
      if (res.added.length) {
        const addedKeys = res.added.map((m) => `mat:${m.id}`);
        setSelected((cur) => [...new Set([...cur, ...addedKeys])]);
      }
      if (res.failed.length) setError(res.failed.join('\n'));
    } catch (e) {
      setError((e as Error).message || 'Dateien konnten nicht geladen werden.');
    } finally {
      setBusy('');
    }
  };

  const saveNote = () => {
    const saved = addCourseTextNote(course.id, noteTitle, noteText);
    if (!saved) return;
    setSelected((cur) => [...new Set([...cur, `mat:${saved.id}`])]);
    setNoteTitle('');
    setNoteText('');
    setAddingNote(false);
  };

  const preparePicked = async (list: ModuleMaterialItem[]): Promise<ModuleMaterialItem[]> => {
    const needsRead = list.some((it) => it.isFile && (!it.text.trim() || it.sharedSource));
    if (!needsRead) return list;
    setBusy('Dateien werden einzeln eingelesen …');
    try {
      return await resolveMaterialItemsText(list);
    } finally {
      setBusy('');
    }
  };

  const onCreateDecks = async () => {
    if (!picked.length) return;
    const ready = await preparePicked(picked);
    if (!ready.some((it) => it.text.trim())) {
      notify('Die ausgewählten Dateien enthalten noch keinen Text – öffne Audio-Dateien zum Anhören oder Transkribieren.');
      return;
    }
    if (ready.length === 1 && hasKey()) {
      setAiDeckItems(ready);
    } else {
      setDeckChoice(ready);
    }
  };

  const onCreateSkill = async () => {
    if (!picked.length) return;
    const ready = await preparePicked(picked);
    if (!ready.some((it) => it.text.trim())) {
      notify('Die ausgewählten Dateien enthalten noch keinen Text – füge Notizen hinzu oder transkribiere Audio zuerst.');
      return;
    }
    setSkillItems(ready);
  };

  const onChatWithPip = async () => {
    if (!picked.length) return;
    const ready = await preparePicked(picked);
    if (!ready.some((it) => it.text.trim())) {
      notify('Die ausgewählten Dateien enthalten noch keinen Text – füge Notizen hinzu oder transkribiere Audio zuerst.');
      return;
    }
    setPipItems(ready);
  };

  const removeItems = (list: ModuleMaterialItem[]) => {
    if (!list.length) return;
    dismissAutoSyncFiles(course.id, list.map((it) => it.name));
    for (const it of list) {
      const matIds = it.courseMaterialIds?.length ? it.courseMaterialIds : it.origin === 'course' ? [it.id] : [];
      for (const mid of matIds) removeCourseMaterial(course.id, mid);
      const refs = it.deckRefs?.length
        ? it.deckRefs
        : it.origin === 'deck' && it.deckId && it.isFile
          ? [{ deckId: it.deckId, fileId: it.id }]
          : [];
      for (const ref of refs) removeDeckFile(ref.deckId, ref.fileId);
      if (it.origin === 'deck' && !it.isFile && it.deckId) {
        updateDeck(it.deckId, { source: '' });
      }
    }
    const rmKeys = new Set(list.map((it) => it.key));
    setSelected((cur) => cur.filter((k) => !rmKeys.has(k)));
    notify(list.length === 1 ? `„${list[0].name}“ aus dem Materialordner entfernt` : `${list.length} Dokumente aus dem Materialordner entfernt`);
  };

  const openLocalAsHomework = async (file: File) => {
    const doc = await importHomeworkFile(file, { courseId: course.id });
    persistHomework((prev) => [doc, ...prev]);
    setSearchParams({ tab: 'homework', doc: doc.id });
  };

  const openDeck = openFile?.deckId ? data.decks.find((d) => d.id === openFile.deckId) : undefined;

  return (
    <div className="course-docs">
      <div
        className={`mbox-drop${dragOver ? ' over' : ''}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          void handleFiles(e.dataTransfer.files);
        }}
      >
        <div className="mbox-drop-text">
          <b>Modul-Materialbox</b>
          <small className="muted">
            PDFs, Folien, Vorlesungs-Audio, Fotos, Word, Code oder beliebige Kursdateien hier speichern – und bei Bedarf Decks oder Skills daraus erstellen.
          </small>
        </div>
        <div className="mbox-drop-actions">
          <button type="button" className="btn primary sm" disabled={Boolean(busy)} onClick={() => fileRef.current?.click()}>
            <IconUpload size={14} /> {busy || 'Dateien hochladen'}
          </button>
          <button type="button" className="btn outline sm" onClick={() => setRecOpen(true)} title="Vorlesung direkt als Audio aufnehmen & im Kurs speichern">
            <IconMic size={14} /> Vorlesung aufnehmen
          </button>
          <button type="button" className="btn outline sm" onClick={() => setAddingNote((v) => !v)}>
            <IconPlus size={14} /> Text / Notiz
          </button>
          <button type="button" className="btn outline sm" onClick={() => setWebOpen(true)} title="YouTube-Transkript oder Web-Artikel importieren">
            🌐 Web / YouTube
          </button>
          <button type="button" className="btn outline sm" onClick={() => setScanOpen(true)} title="Buchseite oder Tafelbild zuschneiden & scannen">
            <IconImage size={14} /> Foto-Scanner
          </button>
          <input
            ref={fileRef}
            type="file"
            multiple
            hidden
            onChange={(e) => {
              void handleFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {addingNote && (
        <div className="mbox-note-form">
          <input
            className="input"
            placeholder="Titel (z. B. Vorlesung 3 – Zusammenfassung)"
            value={noteTitle}
            onChange={(e) => setNoteTitle(e.target.value)}
          />
          <textarea
            className="input"
            rows={4}
            placeholder="Skript-Auszug oder eigene Notizen hier einfügen …"
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
          />
          <div className="row-gap">
            <button type="button" className="btn primary sm" disabled={!noteText.trim()} onClick={saveNote}>
              Im Modul speichern
            </button>
            <button type="button" className="btn ghost sm" onClick={() => setAddingNote(false)}>
              Abbrechen
            </button>
          </div>
        </div>
      )}

      {error && (
        <div className="form-error" role="alert">
          {error}
        </div>
      )}

      <LocalFoldersPanel
        mode="materials"
        courseId={course.id}
        existingMaterials={items}
        onImportFiles={handleFiles}
        onOpenAsHomework={openLocalAsHomework}
      />

      {items.length > 0 ? (
        <>
          <div className="mbox-toolbar">
            <label className="check-row mbox-sel-all">
              <input type="checkbox" checked={allPicked} onChange={toggleAll} />
              <span>
                {picked.length > 0
                  ? `${picked.length} von ${items.length} ausgewählt`
                  : `${items.length} ${items.length === 1 ? 'Datei / Notiz' : 'Dateien & Notizen'} im Modul`}
              </span>
            </label>
            {picked.length > 0 && (
              <div className="mbox-action-btns">
                <button type="button" className="btn primary sm" disabled={Boolean(busy)} onClick={() => void onCreateDecks()}>
                  <IconCards size={14} /> Kartendeck{picked.length > 1 ? 's' : ''} erstellen
                </button>
                <button type="button" className="btn outline sm" disabled={Boolean(busy)} onClick={() => void onCreateSkill()}>
                  <IconSparkle size={14} /> Skill erstellen
                </button>
                <button type="button" className="btn outline sm" disabled={Boolean(busy)} onClick={() => void onChatWithPip()}>
                  <IconChat size={14} /> Mit Pip besprechen
                </button>
                <button type="button" className="btn ghost sm" onClick={() => removeItems(picked)} title="Ausgewählte Dokumente aus dem Materialordner entfernen (Karten bleiben erhalten)">
                  <IconTrash size={14} /> Entfernen
                </button>
              </div>
            )}
          </div>

          <ul className="doc-list mbox-list">
            {items.map((it) => {
              const checked = pickedKeys.includes(it.key);
              const k = it.isFile ? fileKind(it.name, it.type ?? 'application/pdf') : 'text';
              const df = materialAsDeckFile(it);
              return (
                <li key={it.key} className={`mbox-row${checked ? ' checked' : ''}`}>
                  <input
                    type="checkbox"
                    className="mbox-check"
                    checked={checked}
                    aria-label={`${it.name} auswählen`}
                    onChange={() => toggleKey(it.key)}
                  />
                  {df ? (
                    <button
                      type="button"
                      className="doc-item grow"
                      onClick={() => setOpenFile({ file: df, deckId: it.deckId })}
                    >
                      <span className={'file-ico k-' + k}>
                        {k === 'audio' ? <IconMic size={16} /> : k === 'video' ? <IconPlay size={16} /> : k === 'image' ? <IconImage size={16} /> : <IconDoc size={16} />}
                      </span>
                      <span className="doc-text">
                        <b title={it.name}>{it.name}</b>
                        <small className="muted">
                          {FILE_KIND_LABEL[k]} · {fileSize(it.size)}
                          {it.text.length > 0 ? ` · ${it.text.length.toLocaleString('de-DE')} Zeichen` : ''}
                          {it.origin === 'deck' && it.deckName ? ` · aus Deck „${it.deckName}“` : ' · Modul'}
                        </small>
                      </span>
                    </button>
                  ) : it.deckId ? (
                    <Link
                      to={deckUrl(data, data.decks.find((x) => x.id === it.deckId)!, 'source')}
                      className="doc-item grow"
                    >
                      <span className="file-ico k-text">
                        <IconNote size={16} />
                      </span>
                      <span className="doc-text">
                        <b title={it.name}>{it.name}</b>
                        <small className="muted">
                          Notiz · {it.text.length.toLocaleString('de-DE')} Zeichen
                          {it.folder ? ` · ${it.folder}` : ''}
                        </small>
                      </span>
                    </Link>
                  ) : (
                    <div className="doc-item grow static">
                      <span className="file-ico k-text">
                        <IconNote size={16} />
                      </span>
                      <span className="doc-text">
                        <b title={it.name}>{it.name}</b>
                        <small className="muted">Notiz · {it.text.length.toLocaleString('de-DE')} Zeichen · Modul</small>
                      </span>
                    </div>
                  )}
                  {k === 'pdf' && (
                    <button
                      type="button"
                      className="btn ghost sm"
                      title="PDF als Altklausur unter Zeitdruck simulieren"
                      onClick={() =>
                        navigate(
                          `/homework?mode=exam&docId=${encodeURIComponent(it.id)}&courseId=${encodeURIComponent(course.id)}`,
                        )
                      }
                    >
                      <IconTimer size={13} /> Altklausur
                    </button>
                  )}
                  <button
                    type="button"
                    className="icon-btn sm"
                    title="Aus Materialordner entfernen (bestehende Karten bleiben erhalten)"
                    aria-label={`${it.name} entfernen`}
                    onClick={() => removeItems([it])}
                  >
                    <IconTrash size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      ) : (
        <p className="muted small" style={{ margin: '6px 0 0' }}>
          Noch keine Dateien in diesem Modul. Ziehe einfach deine Vorlesungsfolien, PDFs oder Skripte oben hinein.
        </p>
      )}

      {openFile && (
        <FileViewer
          file={openFile.file}
          deck={openDeck}
          courseId={course.id}
          initialPage={openFile.initialPage}
          onClose={() => setOpenFile(null)}
        />
      )}

      {aiDeckItems && (
        <CreateWithAI
          courseId={course.id}
          initialTitle={aiDeckItems.length === 1 ? stemOfName(aiDeckItems[0].name) : course.name}
          initialMaterials={aiDeckItems.map((m) => ({
            name: m.name,
            text: m.text,
            file: materialAsDeckFile(m) ?? undefined,
          }))}
          onClose={() => setAiDeckItems(null)}
        />
      )}

      {deckChoice && (
        <CourseDecksChoiceModal
          course={course}
          items={deckChoice}
          onClose={() => setDeckChoice(null)}
          onOpenCombined={(sel) => {
            setDeckChoice(null);
            setAiDeckItems(sel);
          }}
          onDoneEmpty={(deck) => {
            setDeckChoice(null);
            if (deck) navigate(deckUrl(getState().data, deck, 'source'));
          }}
        />
      )}

      {skillItems && (
        <StartSkillModal
          initialTopic={skillItems.length === 1 ? stemOfName(skillItems[0].name) : course.name}
          material={combineMaterialsText(skillItems, 60000)}
          files={skillItems.map((m) => materialAsDeckFile(m)).filter((f): f is DeckFile => f !== null)}
          courseId={course.id}
          onClose={() => setSkillItems(null)}
        />
      )}

      {pipItems && (
        <CoursePipDrawer
          course={course}
          items={pipItems}
          onClose={() => setPipItems(null)}
        />
      )}

      {webOpen && (
        <Suspense fallback={null}>
          <WebImportModal courseId={course.id} onClose={() => setWebOpen(false)} />
        </Suspense>
      )}
      {scanOpen && (
        <Suspense fallback={null}>
          <PhotoScannerModal courseId={course.id} onClose={() => setScanOpen(false)} />
        </Suspense>
      )}
      {recOpen && (
        <Suspense fallback={null}>
          <LectureRecorderModal
            courseId={course.id}
            onClose={() => setRecOpen(false)}
            onSaved={(matId) => setSelected((cur) => [...new Set([...cur, `mat:${matId}`])])}
          />
        </Suspense>
      )}
    </div>
  );
}

/** Choice dialog when creating flashcard deck(s) from multiple selected module materials (or without API key). */
function CourseDecksChoiceModal({
  course,
  items,
  onClose,
  onOpenCombined,
  onDoneEmpty,
}: {
  course: Course;
  items: ModuleMaterialItem[];
  onClose: () => void;
  onOpenCombined: (items: ModuleMaterialItem[]) => void;
  onDoneEmpty: (firstDeck?: ReturnType<typeof addDeck>) => void;
}) {
  const data = useData();
  const [mode, setMode] = useState<'single' | 'per-file'>(items.length > 1 ? 'per-file' : 'single');
  const [density, setDensityState] = useState<CardDensity>(data.settings.cardDensity ?? 'compact');
  const [folderId, setFolderId] = useState('');
  const setDensity = (d: CardDensity) => {
    setDensityState(d);
    setSettings({ cardDensity: d });
  };

  const withText = items.filter((x) => x.text.trim().length > 0);
  const aiReady = hasKey() && withText.length > 0;
  const folders = course.folders ?? [];
  const graphics = data.settings.cardGraphics !== false;

  const { partSize, tailMax } = chunkLimitFor(aiConfig('gen').provider);
  const est = useMemo(() => {
    if (!aiReady || mode !== 'per-file') return null;
    const allLengths = withText.flatMap((it) => splitMaterial([{ name: it.name, text: it.text }], partSize, tailMax).map((p) => p.text.length));
    return estimate.cardsParts(allLengths, allLengths.map(() => 0), graphics, 1600, [], density);
  }, [aiReady, mode, withText, graphics, density, partSize, tailMax]);

  const startPerFileAi = () => {
    let created = 0;
    for (const it of withText) {
      const deck = addDeck(course.id, stemOfName(it.name), {
        source: it.text,
        ...(folderId ? { folderId } : {}),
      });
      const df = materialAsDeckFile(it);
      if (df) linkExistingFilesToDeck(deck.id, [df]);
      const fresh = getState().data.decks.find((d) => d.id === deck.id)!;
      const parts = splitMaterial([{ name: it.name, text: it.text }], partSize, tailMax);
      startCardJobs(
        fresh,
        parts.map((p) => p.text),
        { counts: parts.map(() => 0), focus: '', graphics, density },
      );
      created++;
    }
    pushToast({
      text: `${created} Kartendecks werden im Hintergrund erstellt – du kannst einfach weiterlernen.`,
      ok: true,
    });
    onClose();
  };

  const createEmptyWithMaterial = () => {
    if (mode === 'per-file' && items.length > 1) {
      let first: ReturnType<typeof addDeck> | undefined;
      for (const it of items) {
        const deck = addDeck(course.id, stemOfName(it.name), {
          source: it.text,
          ...(folderId ? { folderId } : {}),
        });
        const df = materialAsDeckFile(it);
        if (df) linkExistingFilesToDeck(deck.id, [df]);
        if (!first) first = deck;
      }
      pushToast({ text: `${items.length} Decks mit Material in „${course.name}“ angelegt.`, ok: true });
      onDoneEmpty();
    } else {
      const title = items.length === 1 ? stemOfName(items[0].name) : course.name;
      const deck = addDeck(course.id, title, {
        source: combineMaterialsText(items),
        ...(folderId ? { folderId } : {}),
      });
      const dfs = items.map((m) => materialAsDeckFile(m)).filter((f): f is DeckFile => f !== null);
      linkExistingFilesToDeck(deck.id, dfs);
      onDoneEmpty(deck);
    }
  };

  return (
    <Modal
      title="Kartendecks aus Modul-Material erstellen"
      onClose={onClose}
      footer={
        <>
          <button type="button" className="btn ghost" onClick={onClose}>
            Abbrechen
          </button>
          <button type="button" className="btn outline" onClick={createEmptyWithMaterial}>
            Nur mit Material anlegen (ohne KI)
          </button>
          {aiReady && (
            <button
              type="button"
              className="btn primary"
              onClick={() => (mode === 'single' ? onOpenCombined(items) : startPerFileAi())}
            >
              <IconSparkle size={14} />{' '}
              {mode === 'single' ? 'Weiter zu KI-Optionen' : `${withText.length} Decks im Hintergrund erstellen`}
            </button>
          )}
        </>
      }
    >
      <div className="stack-gap">
        <p className="muted small" style={{ margin: 0 }}>
          {items.length} {items.length === 1 ? 'Eintrag' : 'Dateien / Notizen'} ausgewählt. Dateien werden verknüpft, ohne Speicherplatz doppelt zu belegen.
        </p>

        {items.length > 1 && (
          <div className="seg" role="radiogroup" aria-label="Aufteilung">
            <button type="button" role="radio" aria-checked={mode === 'per-file'} className={mode === 'per-file' ? 'on' : ''} onClick={() => setMode('per-file')}>
              1 Deck pro Datei ({items.length} Decks)
            </button>
            <button type="button" role="radio" aria-checked={mode === 'single'} className={mode === 'single' ? 'on' : ''} onClick={() => setMode('single')}>
              1 gemeinsames Deck
            </button>
          </div>
        )}

        {folders.length > 0 && mode === 'per-file' && (
          <div>
            <label className="field-label" htmlFor="mbox-folder">
              Ziel-Ordner im Modul (optional)
            </label>
            <select id="mbox-folder" className="input" value={folderId} onChange={(e) => setFolderId(e.target.value)}>
              <option value="">Direkt im Modul „{course.name}“</option>
              {folders.map((f) => (
                <option key={f.id} value={f.id}>
                  {f.name}
                </option>
              ))}
            </select>
          </div>
        )}

        {aiReady && mode === 'per-file' && (
          <>
            <div>
              <span className="field-label">Kartendichte</span>
              <div className="seg compact" role="radiogroup" aria-label="Kartendichte">
                <button type="button" role="radio" aria-checked={density === 'compact'} className={density === 'compact' ? 'on' : ''} onClick={() => setDensity('compact')}>
                  Kompakt (Kernthemen)
                </button>
                <button type="button" role="radio" aria-checked={density === 'thorough'} className={density === 'thorough' ? 'on' : ''} onClick={() => setDensity('thorough')}>
                  Ausführlich (alle Details)
                </button>
              </div>
            </div>
            {est && <CostHint est={est} />}
          </>
        )}

        {!hasKey() && (
          <p className="muted small" style={{ margin: 0 }}>
            Kein KI-Schlüssel hinterlegt – du kannst die Decks trotzdem direkt mit dem Material anlegen und Karten selbst erstellen.
          </p>
        )}
      </div>
    </Modal>
  );
}

const COURSE_PIP_SUGGESTIONS = [
  'Fasse die wichtigsten Punkte dieser Dateien zusammen.',
  'Welche prüfungsrelevanten Themen hängen hier zusammen?',
  'Stell mir 3 Verständnisfragen zu diesen Unterlagen.',
];

/** Compact slide-over Kurs-Pip chat over the selected course documents in the Materialbox. */
function CoursePipDrawer({
  course,
  items,
  onClose,
}: {
  course: Course;
  items: ModuleMaterialItem[];
  onClose: () => void;
}) {
  const pipName = useStore((s) => s.data.game.pipName?.trim() || 'Pip');
  const apiKey = useStore((s) => s.apiKey);
  const settings = useStore((s) => s.data.settings);
  const presets = useAiPresets();
  const [presetMenu, setPresetMenu] = useState(false);
  const activePreset = useMemo(
    () =>
      findMatchingPreset(presets, {
        provider: settings.provider,
        model: settings.model,
        baseUrl: settings.baseUrl,
        reasoningEffort: settings.reasoningEffort,
        claudeBatch: settings.claudeBatch,
        apiKey,
      }),
    [presets, settings.provider, settings.model, settings.baseUrl, settings.reasoningEffort, settings.claudeBatch, apiKey],
  );

  const [msgs, setMsgs] = useState<ChatMsg[]>([]);
  const msgsRef = useRef<ChatMsg[]>([]);
  msgsRef.current = msgs;
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [streamText, setStreamText] = useState('');
  const streamTextRef = useRef('');
  const abortRef = useRef<AbortController | null>(null);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [notedIdx, setNotedIdx] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const { width: chatWidth, resizing, onResizeStart, onResizeKeyDown, resetWidth } = useChatWidth(420);

  useFocusTrap(drawerRef, true, onClose, {
    capture: true,
    isTop: () => !document.querySelector('.modal-backdrop, .mk-select-menu'),
  });

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs.length, busy, streamText]);

  const material = useMemo(() => combineMaterialsText(items, 24000), [items]);
  const fileNames = useMemo(() => items.map((it) => it.name), [items]);
  const contextLabel =
    fileNames.length === 1
      ? fileNames[0]
      : `${fileNames.length} Dateien: ${fileNames.slice(0, 2).join(', ')}${fileNames.length > 2 ? ` +${fileNames.length - 2}` : ''}`;

  const systemPrompt = useMemo(
    () =>
      `Du bist „${pipName}“, ein freundlicher, fachkundiger KI-Lerntutor für den Kurs „${course.name}“. Der Lernende bespricht mit dir genau diese ausgewählten Kursdateien: ${fileNames.join(', ')}. Nutze das folgende Material als verlässliche Grundlage, nenne bei Bedarf die passende Datei, und sag ehrlich, wenn etwas nicht darin steht. Antworte klar, strukturiert und hilfreich (Markdown erlaubt). ${LANG_RULE}\n\n${material}`,
    [pipName, course.name, fileNames, material],
  );

  const ready = hasKey('chat');

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setInput('');
    setError('');
    streamTextRef.current = '';
    setStreamText('');
    const history: ChatMsg[] = [...msgsRef.current, { role: 'user', content: t }];
    msgsRef.current = history;
    setMsgs(history);
    setBusy(true);
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    abortRef.current = ac;
    try {
      const reply = await streamSystemChat(
        systemPrompt,
        history,
        (partial) => {
          streamTextRef.current = partial;
          setStreamText(partial);
        },
        ac?.signal,
        2000,
      );
      streamTextRef.current = '';
      setStreamText('');
      const next: ChatMsg[] = [...msgsRef.current, { role: 'assistant', content: reply.trim() || '…' }];
      msgsRef.current = next;
      setMsgs(next);
    } catch (e) {
      if ((e as Error).name === 'AbortError') {
        const partial = streamTextRef.current.trim();
        if (partial) {
          const next: ChatMsg[] = [...msgsRef.current, { role: 'assistant', content: partial }];
          msgsRef.current = next;
          setMsgs(next);
        }
        streamTextRef.current = '';
        setStreamText('');
      } else {
        setError((e as Error).message);
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  };

  const saveAnswerToNote = (idx: number, content: string) => {
    let promptTitle = course.name;
    for (let j = idx - 1; j >= 0; j--) {
      if (msgs[j].role === 'user') {
        promptTitle = msgs[j].content.trim().slice(0, 64);
        break;
      }
    }
    const refs = fileNames.map((n) => `[[${n}]]`).join(', ');
    addCourseNote(course.id, {
      title: `Pip: ${promptTitle}`,
      mode: 'markdown',
      body: `Quellen: ${refs}\n\n${content.trim()}`,
    });
    setNotedIdx((cur) => ({ ...cur, [idx]: true }));
    notify('Antwort als Kurs-Notiz gespeichert');
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <>
      <div className="lt-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        ref={drawerRef}
        tabIndex={-1}
        className={`chat-panel lt-drawer${resizing ? ' is-resizing' : ''}`}
        style={{ '--chat-w': `${chatWidth}px` } as CSSProperties}
        role="dialog"
        aria-modal="true"
        aria-label={`Kurs-Pip für ${course.name}`}
      >
        <div
          className="chat-resize-handle"
          role="separator"
          aria-orientation="vertical"
          aria-label="Chat-Breite anpassen"
          aria-valuenow={chatWidth}
          aria-valuemin={300}
          aria-valuemax={860}
          tabIndex={0}
          title="Ziehen, um die Chat-Breite anzupassen (Doppelklick: Standardbreite)"
          onPointerDown={onResizeStart}
          onDoubleClick={resetWidth}
          onKeyDown={onResizeKeyDown}
        />
        <div className="chat-head">
          <PipFace size={26} />
          <b>Kurs-Pip</b>
          <span className="grow" />
          {presets.length > 0 && (
            <div className="chat-preset-wrap">
              <button
                type="button"
                className="btn ghost sm chat-preset-btn"
                aria-expanded={presetMenu}
                aria-haspopup="menu"
                title="KI-Preset direkt wechseln"
                onClick={() => setPresetMenu((v) => !v)}
              >
                <span>{activePreset ? activePreset.name : aiConfig('chat').model.split('/').pop()}</span>
                <IconChevronDown size={12} />
              </button>
              {presetMenu && (
                <PortalMenu className="ai-preset-pop" align="right" onClose={() => setPresetMenu(false)}>
                  <div className="ai-preset-pop-head">KI-Preset wechseln</div>
                  <div className="ai-preset-pop-list">
                    {presets.map((p) => {
                      const isOn = activePreset?.id === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          role="menuitemradio"
                          aria-checked={isOn}
                          className={`ai-preset-pop-item${isOn ? ' on' : ''}`}
                          onClick={() => {
                            applyAiPreset(p);
                            setPresetMenu(false);
                            notify(`KI-Preset: ${p.name}`);
                          }}
                        >
                          <span className="ai-preset-pop-check" aria-hidden="true">
                            {isOn && <IconCheck size={13} />}
                          </span>
                          <span className="ai-preset-pop-text">
                            <b>{p.name}</b>
                            <small>{presetSubtitle(p)}</small>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </PortalMenu>
              )}
            </div>
          )}
          {msgs.length > 0 && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                abortRef.current?.abort();
                streamTextRef.current = '';
                setStreamText('');
                setMsgs([]);
                setError('');
                setNotedIdx({});
              }}
            >
              <IconRefresh size={14} /> Neu
            </button>
          )}
          <button type="button" className="icon-btn" aria-label="Kurs-Pip schließen" onClick={onClose}>
            <IconClose />
          </button>
        </div>

        <div className="lt-context-bar">
          <span className="lt-context-label" title={fileNames.join(', ')}>
            Dateien: {contextLabel}
          </span>
        </div>

        <div ref={scrollRef} className="chat-scroll">
          {!ready ? (
            <NoKeyNotice compact />
          ) : msgs.length === 0 ? (
            <div className="chat-empty">
              <Mascot who="pip" mood="wave" size={88} />
              <p>Frag mich alles zu deinen ausgewählten Unterlagen in „{course.name}“!</p>
              {COURSE_PIP_SUGGESTIONS.map((s) => (
                <button key={s} type="button" className="chip" onClick={() => void send(s)}>
                  {s}
                </button>
              ))}
            </div>
          ) : (
            msgs.map((m, i) =>
              m.role === 'assistant' ? (
                <div key={i} className="msg-row">
                  <PipFace size={26} />
                  <div className={`msg assistant${i === msgs.length - 1 ? ' msg-in' : ''}`}>
                    <Markdown text={m.content} />
                    <div className="chat-msg-actions">
                      <button
                        type="button"
                        className="chat-act-btn"
                        onClick={() => {
                          void navigator.clipboard?.writeText(m.content).catch(() => undefined);
                          setCopiedIdx(i);
                          window.setTimeout(() => setCopiedIdx((cur) => (cur === i ? null : cur)), 1500);
                        }}
                      >
                        {copiedIdx === i ? <IconCheck size={12} /> : <IconCopy size={12} />} {copiedIdx === i ? 'Kopiert' : 'Kopieren'}
                      </button>
                      <SpeakButton text={markdownSpeech(m.content)} label="Vorlesen" className="chat-act-btn" withText />
                      <button
                        type="button"
                        className="chat-act-btn"
                        disabled={!!notedIdx[i]}
                        title="Antwort als neue Kurs-Notiz speichern"
                        onClick={() => saveAnswerToNote(i, m.content)}
                      >
                        {notedIdx[i] ? <IconCheck size={12} /> : <IconNote size={12} />} {notedIdx[i] ? 'In Kurs-Notiz' : 'In Kurs-Notiz'}
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div key={i} className="msg user">
                  {m.content}
                </div>
              ),
            )
          )}
          {busy && (
            <div className="msg-row" role="status" aria-label={`${pipName} antwortet`}>
              <PipFace size={26} />
              {streamText ? (
                <div className="msg assistant msg-in">
                  <Markdown text={streamText} />
                </div>
              ) : (
                <div className="msg assistant typing-dots" aria-hidden="true">
                  <span />
                  <span />
                  <span />
                </div>
              )}
            </div>
          )}
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
        </div>

        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            void send(input);
          }}
        >
          <textarea
            rows={2}
            value={input}
            disabled={!ready}
            placeholder="Frage zu den ausgewählten Kursdateien stellen …"
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                void send(input);
              }
            }}
          />
          {busy ? (
            <button type="button" className="send stop" aria-label="Antwort stoppen" title="Antwort abbrechen" onClick={() => abortRef.current?.abort()}>
              <IconStop size={16} />
            </button>
          ) : (
            <button type="submit" className="send" aria-label="Senden" disabled={!input.trim() || !ready}>
              <IconSend size={16} />
            </button>
          )}
        </form>
        <CostHint
          className="chat-cost"
          label="Pro Frage"
          purpose="chat"
          est={estimate.chat(material.length, msgs.slice(-12).reduce((n, m) => n + m.content.length, 0) + input.length)}
        />
      </aside>
    </>,
    document.body,
  );
}
