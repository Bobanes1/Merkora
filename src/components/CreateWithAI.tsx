import { avoidList, chunkLimitFor, dropDuplicates, shareCount, splitMaterial } from '../lib/chunks';
import { cardFrontText } from '../lib/content';
import { CostHint } from './CostHint';
import { estimate } from '../lib/costs';
import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { applyCuration, shouldCurate, uncovered, type CardDensity } from '../lib/cardCount';
import { aiConfig, cardsPrompt, completeJson, curatePrompt, generateCardsInfo, hasKey, boldOn, loadVisionInfo, supportsImages } from '../lib/ai';
import { helpfulSlides, MAX_SLIDE_IMAGES, renderSlides, slidesInPart } from '../lib/slideImages';
import { isPdf, MATERIAL_ACCEPT, MATERIAL_LABEL, readFileText, readPdfDetailed } from '../lib/files';
import { figureLabel, markFigures, pickFigurePages } from '../lib/slides';
import { figureInfo, figurePreview, registerFigures } from '../lib/figureFiles';
import { attachFiles, linkExistingFilesToDeck, materialAsDeckFile } from '../lib/deckFiles';
import { combineMaterialsText, stemOfName, unifiedCourseMaterials } from '../lib/courseDocs';
import { SLIDE_FIGURES } from '../config';
import { canSurviveClose, MAX_PARALLEL, startCardJobs } from '../lib/jobs';
import { cleanSvg, withGraphics } from '../lib/graphics';
import { parseDiagram, PALETTES, renderDiagram } from '../lib/diagram';
import { useResolvedTheme } from '../lib/theme';
import { addCards, addCourse, addDeck, addWorkspace, deckUrl, getState, setSettings, updateDeck, useData, useStore, type DeckFile } from '../lib/store';
import { IconClose, IconDoc, IconFolder, IconGlobe, IconSparkle, IconStop, IconTrash, IconUpload } from './Icons';
import { MaterialFolderPicker } from './MaterialFolderPicker';
import { Modal } from './Modal';
import { NoKeyNotice } from './NoKey';

const WebImportModal = lazy(() => import('./WebImportModal').then((m) => ({ default: m.WebImportModal })));

type Draft = { front: string; back: string; svg?: string; diagram?: unknown; figure?: unknown; keep: boolean };
type PdfInfo = { file: File; pages: string[]; figures: number[] };

/** Small look at the PDF slide the AI chose for a card (in the review list). */
function DraftFigure({ setId, num }: { setId?: string; num: unknown }) {
  const [url, setUrl] = useState<string | null>(null);
  const info = figureInfo(setId, num);
  useEffect(() => {
    let u: string | null = null;
    void figurePreview(setId, num).then((b) => {
      if (b) setUrl((u = URL.createObjectURL(b)));
    });
    return () => {
      if (u) URL.revokeObjectURL(u);
    };
  }, [setId, num]);
  if (!info) return null;
  return (
    <figure className="slide-figure draft-figure">
      {url ? <img className="slide-img" src={url} alt={figureLabel(info)} /> : <div className="slide-loading">Folie wird geladen …</div>}
      <figcaption>{figureLabel(info)}</figcaption>
    </figure>
  );
}

/** Upload a PDF / paste notes → AI makes flashcards → review → save into a new or existing deck. */
export function CreateWithAI({
  onClose,
  deckId,
  courseId: presetCourse,
  onBack,
  initialNotes,
  initialFile,
  initialTitle,
  initialMaterials,
}: {
  onClose: () => void;
  deckId?: string;
  courseId?: string;
  /** Shows a "Zurück" button (e.g. back to the "Neues Deck" choice). */
  onBack?: () => void;
  /** Text and/or file handed over from the start page. */
  initialNotes?: string;
  initialFile?: File;
  /** Suggested title for a newly created deck (e.g. from a course material or skill). */
  initialTitle?: string;
  /** Pre-extracted materials & already-stored files (reused without re-uploading blobs). */
  initialMaterials?: { name: string; text: string; file?: DeckFile }[];
}) {
  const data = useData();
  const navigate = useNavigate();
  const theme = useResolvedTheme();
  const fileRef = useRef<HTMLInputElement>(null);
  const existing = deckId ? data.decks.find((d) => d.id === deckId) : undefined;
  const [notes, setNotes] = useState(initialNotes ?? '');
  const [files, setFiles] = useState<{ id: number; name: string; text: string; pdf?: PdfInfo; src?: File; linked?: DeckFile }[]>(() =>
    (initialMaterials ?? []).map((m, idx) => ({ id: Date.now() + idx, name: m.name, text: m.text, ...(m.file ? { linked: m.file } : {}) })),
  );
  // models and figures from PDF slides (Einstellungen › KI) – per run it can be switched off as well
  const slideSetting = useStore((s) => s.data.settings.slideFigures ?? true);
  const slideOn = SLIDE_FIGURES && slideSetting;
  const [useFigures, setUseFigures] = useState(true);
  const figureCount = files.reduce((n, f) => n + (f.pdf?.figures.length ?? 0), 0);
  // pictures help only where a slide shows a figure with little text (models, diagrams, charts as image)
  const helpful = files.map((f) => (f.pdf ? helpfulSlides(f.pdf.pages, f.pdf.figures) : []));
  const helpfulCount = helpful.reduce((n, h) => n + h.length, 0);
  const withFigures = slideOn && useFigures && figureCount > 0;
  // slide pictures for the AI: slides with figures go along as images (only models that read images)
  const [visionTick, setVisionTick] = useState(0);
  useEffect(() => {
    void loadVisionInfo().then(() => setVisionTick((t) => t + 1));
  }, []);
  const customVision = useStore((s) => !!s.data.settings.customVision);
  const visionOk = visionTick >= 0 && supportsImages(aiConfig('gen'), customVision);
  const slideImagesSetting = useStore((s) => s.data.settings.slideImages !== false);
  const withSlideImages = visionOk && slideImagesSetting && helpfulCount > 0;
  const [imagesDropped, setImagesDropped] = useState(false);
  const marked =
    withFigures || withSlideImages
      ? markFigures(
          files.flatMap((f, k) => (f.pdf ? [{ name: f.name, pages: f.pdf.pages, figures: withFigures ? f.pdf.figures : helpful[k] }] : [])),
        )
      : null;
  const [figSet, setFigSet] = useState<string | undefined>();
  /** Keeps the PDFs of this run so that the chosen slides can become pictures (also in background jobs). */
  const prepareFigures = () =>
    marked && withFigures ? registerFigures(Object.fromEntries(files.filter((f) => f.pdf).map((f) => [f.name, f.pdf!.file])), marked.figures) : undefined;
  const [useSource, setUseSource] = useState(false);
  const oldSource = existing?.source.trim() ?? '';
  const fileDocs = (() => {
    const seenTexts = new Set<string>();
    return files
      .map((x) => ({
        name: x.name,
        text: ((marked && x.pdf && marked.texts.find((t) => t.name === x.name)?.text) || x.text).trim(),
      }))
      .filter((d) => {
        if (!d.text) return false;
        if (d.text.length > 200 && seenTexts.has(d.text)) return false;
        seenTexts.add(d.text);
        return true;
      });
  })();
  const extraDocs = [
    ...(notes.trim() ? [{ name: 'Notizen', text: notes.trim() }] : []),
    ...(useSource && oldSource ? [{ name: 'Bisheriges Lernmaterial', text: oldSource }] : []),
  ];
  const allDocs = [...fileDocs, ...extraDocs];
  const text = combineMaterialsText(allDocs);
  // long material is split according to the provider's context capacity (cloud models process up to 120k–150k in one request)
  const { partSize, tailMax } = chunkLimitFor(aiConfig('gen').provider);
  const parts = splitMaterial(allDocs, partSize, tailMax);
  const [name, setName] = useState(initialTitle ?? '');
  const [webImportOpen, setWebImportOpen] = useState(false);
  const [folderPickerOpen, setFolderPickerOpen] = useState(false);
  const totalCourseMaterials = data.courses.reduce((sum, c) => sum + unifiedCourseMaterials(c, data.decks).length, 0);
  // 0 = automatic (as many cards as the material needs)
  const [count, setCount] = useState(0);
  // „Automatisch“: compact (main topics, the default) or thorough – remembered
  const [density, setDensityState] = useState<CardDensity>(data.settings.cardDensity ?? 'compact');
  const setDensity = (d: CardDensity) => {
    setDensityState(d);
    setSettings({ cardDensity: d });
  };
  // fixed number: at most 50 for one part, 300 for several
  const counts = shareCount(count > 0 ? Math.min(count, parts.length > 1 ? 300 : 50) : 0, parts);
  const [focus, setFocus] = useState('');
  // "Mit Grafiken" is on unless switched off once (remembered)
  const [graphics, setGraphicsState] = useState(data.settings.cardGraphics !== false);
  const setGraphics = (v: boolean) => {
    setGraphicsState(v);
    setSettings({ cardGraphics: v ? undefined : false });
  };
  const [courseId, setCourseId] = useState(presetCourse ?? data.courses[0]?.id ?? '');
  const [busy, setBusy] = useState('');
  const [error, setError] = useState('');
  const [drafts, setDrafts] = useState<Draft[] | null>(null);
  const [curated, setCurated] = useState(0);
  const [topicCount, setTopicCount] = useState(0);
  const [topicMissing, setTopicMissing] = useState(0);
  const abortRef = useRef<AbortController | null>(null);
  const errorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (error && text.trim().length >= 40) setError('');
  }, [error, text]);

  const checkMaterialReady = (): boolean => {
    const trimmedLen = text.trim().length;
    if (trimmedLen >= 40) return true;
    const msg =
      trimmedLen === 0
        ? `Fehlt noch: Lernmaterial – lade mindestens eine Datei hoch (PDF, Word, PowerPoint), wähle Material aus dem Ordner oder füge Notizen ein (mind. 40 Zeichen)${oldSource ? ' – oder aktiviere „Bisheriges Lernmaterial verwenden“.' : '.'}`
        : `Fehlt noch: Das Lernmaterial ist noch zu kurz (${trimmedLen} / 40 Zeichen) – bitte füge etwas mehr Text oder eine Datei hinzu.`;
    setError(msg);
    requestAnimationFrame(() => errorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
    return false;
  };

  /** Reads one or several files one after another; a broken file does not stop the others. */
  const onFiles = async (list?: FileList | File[] | null) => {
    const all = Array.from(list ?? []);
    if (!all.length) return;
    setError('');
    const failed: string[] = [];
    for (const [i, f] of all.entries()) {
      setBusy(all.length > 1 ? `Datei ${i + 1} von ${all.length} wird gelesen …` : 'Datei wird gelesen …');
      try {
        let t: string;
        let pdf: PdfInfo | undefined;
        if (isPdf(f)) {
          // also notes which slides show a model or figure
          const r = await readPdfDetailed(f);
          t = r.pages.filter((x) => x).join('\n\n');
          pdf = { file: f, pages: r.pages, figures: pickFigurePages(r.stats) };
        } else t = await readFileText(f);
        setFiles((cur) => [...cur.filter((x) => x.name !== f.name), { id: Date.now() + i, name: f.name, text: t, ...(pdf ? { pdf } : {}), src: f }]);
        setName((n) => n || f.name.replace(/\.[^.]+$/, ''));
      } catch (e) {
        failed.push(`${f.name}: ${(e as Error).message}`);
      }
    }
    setBusy('');
    if (failed.length) setError(failed.join('\n'));
  };
  const onFile = (f?: File) => onFiles(f ? [f] : []);

  useEffect(() => {
    if (initialFile) void onFile(initialFile);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /** Hands the work to the background: the window closes right away, cards appear in the deck when ready. */
  const run = async () => {
    if (!checkMaterialReady()) return;
    setError('');
    let target = existing;
    if (!target) {
      let cid = courseId;
      if (!cid) {
        const ws = data.workspaces[0] ?? addWorkspace('Erster Workspace');
        cid = addCourse(ws.id, 'Erster Kurs').id;
      }
      target = addDeck(cid, name.trim() || 'Neues Deck', { source: text });
    } else if (!useSource) {
      updateDeck(target.id, { source: [oldSource, text].filter(Boolean).join('\n\n') });
    }
    // the presentations themselves stay with the deck (shown under "Lernmaterial")
    linkExistingFilesToDeck(target.id, files.flatMap((x) => (x.linked ? [x.linked] : [])));
    await attachFiles(
      target.id,
      files.flatMap((x) => (x.src ? [x.src] : [])),
      Object.fromEntries(files.map((x) => [x.name, x.text])),
    );
    const fresh = getState().data.decks.find((d) => d.id === target!.id)!;
    // long material: one part after another, each knowing the cards made before
    startCardJobs(fresh, parts.map((p) => p.text), { counts, focus, graphics, figureSet: prepareFigures(), slideImages: withSlideImages, density });
    onClose();
    navigate(deckUrl(getState().data, fresh, 'cards'));
  };

  /** Waits here and lets you check every card before saving. */
  const runAndReview = async () => {
    if (!checkMaterialReady()) return;
    setError('');
    setBusy('Die KI erstellt deine Karteikarten …');
    // „Stoppen“: running requests are aborted, no further part starts; the cards so far can be checked
    const ac = new AbortController();
    abortRef.current = ac;
    let topicTotal = 0;
    let missingTotal = 0;
    const made: { front: string; back: string; svg?: string; diagram?: unknown; figure?: unknown }[] = [];
    const set = prepareFigures();
    setFigSet(set);
    // only the most recent cards of the deck (the AI need not see hundreds of unrelated questions)
    const before = existing ? existing.cards.slice(-60).map(cardFrontText) : [];
    const results: (typeof made)[] = new Array(parts.length);
    try {
      const n = parts.length;
      let done = 0;
      if (n > 1) setBusy(`${n} Teile werden gleichzeitig bearbeitet …`);
      /** One part: its cards, and more while the answer was cut off at the length limit. */
      const onePart = async (i: number) => {
        const p = parts[i];
        const slides = withSlideImages ? await renderSlides(slidesInPart(p.text), async (name) => files.find((x) => x.name === name)?.src) : undefined;
        const got: typeof made = [];
        const hits: unknown[] = [];
        const take = (cards: { topic?: number }[]) => {
          for (const { topic, ...c } of cards as ({ topic?: number } & (typeof made)[number])[]) {
            hits.push(topic);
            got.push(c);
          }
        };
        try {
          let r = await generateCardsInfo(p.text, counts[i], focus, graphics, n > 1 ? { i: i + 1, n, avoid: avoidList(before) } : undefined, !!set, slides, () => setImagesDropped(true), ac.signal, density);
          // the part's topic list (automatic number): continuations number by it, missing topics are asked for once
          const topics = counts[i] > 0 ? [] : r.topics;
          take(r.cards);
          for (let more = 0; r.cut && more < 3; more++) {
            const left = counts[i] > 0 ? Math.max(0, counts[i] - got.length) : 0;
            if (counts[i] > 0 && !left) break;
            r = await generateCardsInfo(p.text, left, focus, graphics, { i: i + 1, n, more: true, avoid: avoidList([...before, ...got.map((c) => c.front)]), ...(topics.length ? { topics } : {}) }, !!set, slides, () =>
              setImagesDropped(true),
            ac.signal, density);
            take(r.cards);
          }
          const gaps = uncovered(topics, hits);
          if (gaps.length) {
            const g = await generateCardsInfo(p.text, 0, focus, graphics, { i: i + 1, n, gaps, avoid: avoidList([...before, ...got.map((c) => c.front)]) }, !!set, slides, () => setImagesDropped(true), ac.signal, density);
            take(g.cards);
            // one card per missing topic was asked for
            missingTotal += Math.max(0, gaps.length - g.cards.length);
          }
          topicTotal += topics.length;
        } catch (e) {
          // stopped: keep what this part has so far
          if (!ac.signal.aborted) throw e;
        }
        done++;
        if (n > 1) setBusy(`${done} von ${n} Teilen fertig …`);
        return got;
      };
      // up to 3 parts at the same time (much faster than one after another)
      let next = 0;
      await Promise.all(
        Array.from({ length: Math.min(MAX_PARALLEL, n) }, async () => {
          while (next < n && !ac.signal.aborted) {
            const i = next++;
            results[i] = await onePart(i);
          }
        }),
      );
      // parts side by side may make the same card: keep the first
      made.push(...dropDuplicates(results.filter(Boolean).flat(), before));
      // long material, number left to the AI: duplicates and unimportant cards come unticked (you can tick them again)
      let drop = new Set<number>();
      if (!counts.some((c) => c > 0) && shouldCurate(made.length, parts.map((x) => x.text.length), density) && !ac.signal.aborted) {
        setBusy('Doppelte und unwichtige Karten werden aussortiert …');
        try {
          const cp = curatePrompt(made, [], density);
          const r = await completeJson<{ drop?: unknown }>(cp.system, cp.user, cp.maxTokens);
          drop = new Set(applyCuration(made.length, r?.drop));
        } catch {
          /* keep all */
        }
      }
      setCurated(drop.size);
      setTopicCount(topicTotal);
      setTopicMissing(missingTotal);
      if (ac.signal.aborted) setError(made.length ? 'Gestoppt – du kannst die bisherigen Karten prüfen und speichern.' : 'Gestoppt – es wurden noch keine Karten erstellt.');
      // review only once all parts are done
      if (made.length) setDrafts(made.map((c, k) => ({ ...c, keep: !drop.has(k) })));
      else if (!ac.signal.aborted) setError('Die KI hat in diesem Material nichts Prüfungsrelevantes gefunden und keine Karten erstellt.');
    } catch (e) {
      // a later part failed: keep what is there so far for review
      if (!made.length) made.push(...dropDuplicates(results.filter(Boolean).flat(), before));
      if (made.length) setDrafts(made.map((c) => ({ ...c, keep: true })));
      setError(made.length ? `Ein Teil hat nicht geklappt (${(e as Error).message}). Die ${made.length} Karten aus den vorherigen Teilen kannst du trotzdem prüfen und speichern.` : (e as Error).message);
    } finally {
      setBusy('');
      abortRef.current = null;
    }
  };

  const save = async () => {
    const keep = (drafts || []).filter((d) => d.keep && d.front.trim() && d.back.trim());
    let target = existing;
    if (!target) {
      let cid = courseId;
      if (!cid) {
        const ws = data.workspaces[0] ?? addWorkspace('Erster Workspace');
        cid = addCourse(ws.id, 'Erster Kurs').id;
      }
      target = addDeck(cid, name.trim() || 'Neues Deck', { source: text });
    } else if (!useSource) {
      updateDeck(target.id, { source: [oldSource, text].filter(Boolean).join('\n\n') });
    }
    addCards(target.id, await withGraphics(keep, figSet));
    linkExistingFilesToDeck(target.id, files.flatMap((x) => (x.linked ? [x.linked] : [])));
    await attachFiles(
      target.id,
      files.flatMap((x) => (x.src ? [x.src] : [])),
      Object.fromEntries(files.map((x) => [x.name, x.text])),
    );
    const fresh = getState().data.decks.find((d) => d.id === target!.id)!;
    onClose();
    navigate(deckUrl(getState().data, fresh, 'cards'));
  };

  if (!hasKey())
    return (
      <Modal
        title="Karten mit KI erstellen"
        onClose={onClose}
        footer={
          <>
            {onBack ? (
              <button type="button" className="btn outline" onClick={onBack}>
                ← Karten selbst anlegen / importieren
              </button>
            ) : existing ? (
              <button
                type="button"
                className="btn outline"
                onClick={() => {
                  onClose();
                  navigate(deckUrl(data, existing, 'cards'));
                }}
              >
                Karten selbst anlegen
              </button>
            ) : (
              <button
                type="button"
                className="btn outline"
                onClick={() => {
                  onClose();
                  navigate('/library');
                }}
              >
                Zur Bibliothek (Offline)
              </button>
            )}
            <button type="button" className="btn ghost" onClick={onClose}>
              Schließen
            </button>
          </>
        }
      >
        <NoKeyNotice
          offlineAction={
            onBack
              ? { label: 'Karten selbst anlegen / Text importieren', onClick: onBack }
              : existing
                ? {
                    label: 'Karten selbst anlegen',
                    onClick: () => {
                      onClose();
                      navigate(deckUrl(data, existing, 'cards'));
                    },
                  }
                : undefined
          }
        />
      </Modal>
    );

  if (drafts)
    return (
      <Modal
        wide
        title={`${drafts.filter((d) => d.keep).length} Karteikarten prüfen`}
        onClose={onClose}
        footer={
          <>
            <button type="button" className="btn ghost" onClick={() => setDrafts(null)}>
              Zurück
            </button>
            <button type="button" className="btn primary" onClick={save} disabled={!drafts.some((d) => d.keep)}>
              {existing ? 'Zum Deck hinzufügen' : 'Deck speichern'}
            </button>
          </>
        }
      >
        {topicCount > 0 && (
          <p className="muted small">
            Die KI hat {topicCount} Themen im Material gefunden{topicMissing ? ` – ${topicMissing} davon noch ohne eigene Karte.` : ' und zu jedem eine Karte erstellt.'}
          </p>
        )}
        {curated > 0 && (
          <p className="form-ok small">
            {curated} doppelte oder unwichtige {curated === 1 ? 'Karte ist' : 'Karten sind'} schon abgewählt – du kannst sie wieder anhaken.
          </p>
        )}
        <p className="muted">
          Bearbeite oder entferne Karten, bevor du sie speicherst.{boldOn() && <> Wörter in **Sternchen** werden fett gespeichert.</>}
        </p>
        {error && (
          <div className="form-warn" role="alert">
            {error}
          </div>
        )}
        <div className="draft-list">
          {drafts.map((d, i) => (
            <div key={i} className={`draft ${d.keep ? '' : 'off'}`}>
              <div className="draft-fields">
                <textarea
                  className="input"
                  rows={2}
                  value={d.front}
                  aria-label="Vorderseite"
                  onChange={(e) => setDrafts(drafts.map((x, k) => (k === i ? { ...x, front: e.target.value } : x)))}
                />
                <textarea
                  className="input"
                  rows={2}
                  value={d.back}
                  aria-label="Rückseite"
                  onChange={(e) => setDrafts(drafts.map((x, k) => (k === i ? { ...x, back: e.target.value } : x)))}
                />
                {!!d.figure && figureInfo(figSet, d.figure) && <DraftFigure setId={figSet} num={d.figure} />}
                {!d.figure && !!d.diagram && !!parseDiagram(d.diagram) && (
                  // our own SVG with escaped labels
                  <div className="diagram draft-diagram" dangerouslySetInnerHTML={{ __html: renderDiagram(parseDiagram(d.diagram)!, PALETTES[theme]) }} />
                )}
                {!d.diagram && d.svg && cleanSvg(d.svg) && (
                  <img className="draft-svg" alt="Grafik zur Karte" src={'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(cleanSvg(d.svg)!)} />
                )}
              </div>
              <button
                type="button"
                className="icon-btn"
                aria-label={d.keep ? 'Karte entfernen' : 'Karte behalten'}
                onClick={() => setDrafts(drafts.map((x, k) => (k === i ? { ...x, keep: !x.keep } : x)))}
              >
                <IconTrash size={16} />
              </button>
            </div>
          ))}
        </div>
      </Modal>
    );

  return (
    <Modal
      wide
      title={existing ? `Karten für „${existing.name}“ erstellen` : 'Neues Deck mit KI erstellen'}
      onClose={onClose}
      footer={
        <>
          {onBack ? (
            <button type="button" className="btn ghost" onClick={onBack}>
              ← Zurück
            </button>
          ) : (
            <button type="button" className="btn ghost" onClick={onClose}>
              Abbrechen
            </button>
          )}
          <button
            type="button"
            className={`btn outline${text.trim().length < 40 ? ' is-soft-disabled' : ''}`}
            aria-disabled={!!busy || text.trim().length < 40}
            onClick={runAndReview}
            disabled={!!busy}
          >
            {busy ? busy : 'Erst prüfen, dann speichern'}
          </button>
          {busy && abortRef.current && (
            <button type="button" className="btn ghost" onClick={() => abortRef.current?.abort()} title="Stoppen – die bisherigen Karten kannst du prüfen">
              <IconStop size={14} /> Stoppen
            </button>
          )}
          <button
            type="button"
            className={`btn primary${text.trim().length < 40 ? ' is-soft-disabled' : ''}`}
            aria-disabled={!!busy || text.trim().length < 40}
            onClick={() => void run().catch((e: Error) => setError(e.message))}
            disabled={!!busy}
          >
            <IconSparkle size={16} /> Im Hintergrund erstellen
          </button>
        </>
      }
    >
      <p className="muted small bg-hint">
        „Im Hintergrund erstellen“: Das Fenster schließt sich sofort und du kannst weiterlernen. Die Karten erscheinen von selbst im Deck,
        sobald die KI fertig ist{canSurviveClose() ? ' – auch wenn du die Website zwischendurch schließt' : ''}.
      </p>
      <div
        className="dropzone"
        onClick={() => fileRef.current?.click()}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          void onFiles(e.dataTransfer.files);
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => e.key === 'Enter' && fileRef.current?.click()}
      >
        <IconUpload size={26} />
        <b>{files.length ? 'Weitere Dateien hinzufügen' : `Dateien hierher ziehen (${MATERIAL_LABEL})`}</b>
        <span>oder klicken, um eine oder mehrere Dateien auszuwählen. Sie werden nur auf deinem Gerät gelesen.</span>
        <input ref={fileRef} type="file" multiple accept={MATERIAL_ACCEPT} hidden onChange={(e) => {
            void onFiles(e.target.files);
            // allows choosing the same file again later
            e.target.value = '';
          }}
        />
      </div>
      <div className="row-gap between" style={{ marginTop: 8, flexWrap: 'wrap' }}>
        <button
          type="button"
          className={`btn outline sm${folderPickerOpen ? ' active' : ''}`}
          aria-expanded={folderPickerOpen}
          onClick={() => setFolderPickerOpen((o) => !o)}
        >
          <IconFolder size={14} /> Aus Materialordner wählen{totalCourseMaterials > 0 ? ` (${totalCourseMaterials})` : ''}
        </button>
      </div>
      {folderPickerOpen && (
        <MaterialFolderPicker
          courseId={existing?.courseId ?? courseId}
          alreadyPickedNames={files.map((x) => x.name)}
          onClose={() => setFolderPickerOpen(false)}
          onPick={(pickedItems, pickedCourseId) => {
            if (!pickedItems.length) return;
            setFiles((cur) => {
              const next = [...cur];
              const ts = Date.now();
              for (const [idx, it] of pickedItems.entries()) {
                const df = materialAsDeckFile(it);
                const withoutDup = next.filter((x) => x.name !== it.name);
                next.length = 0;
                next.push(
                  ...withoutDup,
                  {
                    id: ts + idx,
                    name: it.name,
                    text: it.text,
                    ...(df ? { linked: df } : {}),
                  },
                );
              }
              return next;
            });
            if (!name.trim()) setName(stemOfName(pickedItems[0].name));
            if (!existing && pickedCourseId) setCourseId(pickedCourseId);
            setFolderPickerOpen(false);
          }}
        />
      )}
      {files.length > 0 && (
        <div className="attachments">
          {files.map((x) => (
            <span key={x.id} className="attachment">
              <IconDoc size={14} />
              <b>{x.name}</b>
              <small>{Math.round(x.text.length / 1000) || '<1'}k Zeichen</small>
              <button type="button" className="icon-btn" aria-label={`${x.name} entfernen`} onClick={() => setFiles((cur) => cur.filter((y) => y.id !== x.id))}>
                <IconClose size={12} />
              </button>
            </span>
          ))}
        </div>
      )}
      {parts.length > 1 && (
        <div className="parts-info">
          <b>
            Viel Material ({Math.round(text.length / 1000)}k Zeichen) – die KI arbeitet es in {parts.length} Schritten durch
          </b>
          <p className="muted small">
            Teil für Teil, damit nichts verloren geht. Jeder Schritt kennt die Karten der vorherigen, so gibt es keine Dopplungen.
          </p>
          <ol>
            {parts.map((p, i) => (
              <li key={i}>
                {p.label} <small className="muted">({Math.round(p.text.length / 1000) || '<1'}k Zeichen)</small>
              </li>
            ))}
          </ol>
        </div>
      )}
      {oldSource && (
        <label className="check-row">
          <input type="checkbox" checked={useSource} onChange={(e) => setUseSource(e.target.checked)} />
          <span>Bisheriges Lernmaterial dieses Decks mitverwenden ({Math.round(oldSource.length / 1000) || '<1'}k Zeichen)</span>
        </label>
      )}
      <div className="row-gap between" style={{ marginTop: 8 }}>
        <label className="field-label" htmlFor="ai-text" style={{ margin: 0 }}>
          {files.length ? 'Eigene Notizen (optional)' : 'Oder füge deine Notizen ein'}
        </label>
        <button type="button" className="btn ghost sm" onClick={() => setWebImportOpen(true)}>
          <IconGlobe size={14} /> YouTube / Web-URL
        </button>
      </div>
      {webImportOpen && (
        <Suspense fallback={null}>
          <WebImportModal
            courseId={courseId}
            onClose={() => setWebImportOpen(false)}
            onUseText={(impTitle, impText) => {
              setNotes((prev) => [prev, impText].filter(Boolean).join('\n\n'));
              if (!name.trim() && impTitle) setName(impTitle);
            }}
          />
        </Suspense>
      )}
      <textarea
        id="ai-text"
        className="input"
        rows={7}
        placeholder="Füge hier deinen Lernstoff ein – Vorlesungsnotizen, ein Kapitel, eine Webseite …"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
      />
      <div className="form-grid">
        {!existing && (
          <>
            <div>
              <label className="field-label" htmlFor="ai-name">
                Name des Decks
              </label>
              <input id="ai-name" className="input" value={name} placeholder="z. B. Zellbiologie Kapitel 3" onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <label className="field-label" htmlFor="ai-course">
                Kurs
              </label>
              <select id="ai-course" className="input" value={courseId} onChange={(e) => setCourseId(e.target.value)}>
                {data.courses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {data.workspaces.find((w) => w.id === c.workspaceId)?.name} › {c.name}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
        <div>
          <span className="field-label">Anzahl Karten</span>
          <div className="seg count-kind" role="radiogroup" aria-label="Anzahl Karten">
            <button type="button" role="radio" aria-checked={count === 0} className={count === 0 ? 'on' : ''} onClick={() => setCount(0)}>
              Automatisch
            </button>
            <button type="button" role="radio" aria-checked={count > 0} className={count > 0 ? 'on' : ''} onClick={() => count === 0 && setCount(15)}>
              Feste Anzahl
            </button>
          </div>
          {count === 0 ? (
            <>
              <div className="seg density-kind" role="radiogroup" aria-label="Umfang">
                <button type="button" role="radio" aria-checked={density === 'compact'} className={density === 'compact' ? 'on' : ''} onClick={() => setDensity('compact')}>
                  Kompakt
                </button>
                <button type="button" role="radio" aria-checked={density === 'thorough'} className={density === 'thorough' ? 'on' : ''} onClick={() => setDensity('thorough')}>
                  Gründlich
                </button>
              </div>
              <small className="muted count-hint">
                {density === 'compact'
                  ? 'Das Wichtigste: die Hauptthemen, je eine gute Karte – auch aus langen Zusammenfassungen nur so viele wie nötig.'
                  : 'Auch wichtige Details: mehr Karten, jedes Thema des Materials bekommt eine.'}
              </small>
            </>
          ) : (
            <>
              <label className="field-label" htmlFor="ai-count">
                {count} Karten{parts.length > 1 ? ` insgesamt (auf ${parts.length} Teile verteilt)` : ''}
              </label>
              <input
                id="ai-count"
                type="range"
                min={5}
                max={parts.length > 1 ? 300 : 50}
                step={5}
                value={Math.min(count, parts.length > 1 ? 300 : 50)}
                onChange={(e) => setCount(+e.target.value)}
              />
            </>
          )}
        </div>
        <div>
          <label className="field-label" htmlFor="ai-focus">
            Schwerpunkt (optional)
          </label>
          <input id="ai-focus" className="input" value={focus} placeholder="z. B. Definitionen, Formeln" onChange={(e) => setFocus(e.target.value)} />
        </div>
      </div>
      {slideOn && figureCount > 0 && (
        <label className="check-row">
          <input type="checkbox" checked={useFigures} onChange={(e) => setUseFigures(e.target.checked)} />
          <span>
            <b>Modelle und Abbildungen aus den Folien übernehmen</b> – {figureCount} {figureCount === 1 ? 'Folie' : 'Folien'} mit Abbildungen erkannt. Die KI
            wählt passende Folien für die Karten aus, Merkora hängt ein Bild genau dieser Folie an.
          </span>
        </label>
      )}
      {helpfulCount > 0 && (
        <label className={'check-row' + (visionOk ? '' : ' disabled')}>
          <input type="checkbox" checked={withSlideImages} disabled={!visionOk} onChange={(e) => setSettings({ slideImages: e.target.checked ? undefined : false })} />
          <span>
            <b>Folien-Bilder mitschicken</b> – {helpfulCount} {helpfulCount === 1 ? 'Folie zeigt' : 'Folien zeigen'} eine Grafik mit wenig Text (Modell, Diagramm,
            Tabelle als Bild). Die KI sieht diese Folien als Bild (bis zu {MAX_SLIDE_IMAGES} pro Teil) – bei Folien mit viel Text reicht der Text.
            {!visionOk && (
              <small className="muted">
                {' '}
                Dein Modell ({aiConfig('gen').model}) kann keine Bilder lesen – es bekommt nur den Text der Folien.
              </small>
            )}
            {imagesDropped && <small className="muted"> Das Modell hat die Bilder abgelehnt – es wurde nur der Text verwendet.</small>}
          </span>
        </label>
      )}
      {helpfulCount > 0 && aiConfig('gen').provider === 'custom' && (
        <label className="check-row">
          <input type="checkbox" checked={customVision} onChange={(e) => setSettings({ customVision: e.target.checked })} />
          <span>Mein Modell versteht Bilder</span>
        </label>
      )}
      <label className="check-row graphics-opt">
        <input type="checkbox" checked={graphics} onChange={(e) => setGraphics(e.target.checked)} />
        <span>
          <b>Mit Grafiken:</b> Die KI zeichnet für passende Karten ein Schaubild, einen Graphen oder eine Abbildung auf die Rückseite.
        </span>
      </label>
      {text.trim().length > 0 && text.trim().length < 40 && <p className="muted small">Bitte etwas mehr Text eingeben.</p>}
      {text.trim().length >= 40 && (
        <CostHint
          label={`${parts.length > 1 ? `${parts.length} Teile zusammen, ` : ''}inkl. Anleitung für die KI${withSlideImages ? ' und Folien-Bilder' : ''}`}
          est={estimate.cardsParts(
            parts.map((p) => p.text.length),
            counts,
            graphics,
            // the instructions as they are really sent (graphics rule, slide note …)
            cardsPrompt('', 0, focus, graphics, undefined, withFigures, withSlideImages ? ['x'] : []).system.length,
            parts.map((p) => (withSlideImages ? slidesInPart(p.text).length : 0)),
            density,
          )}
        />
      )}
      {error && (
        <div ref={errorRef} className="form-error" role="alert">
          {error}
        </div>
      )}
    </Modal>
  );
}
