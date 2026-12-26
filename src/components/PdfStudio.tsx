/**
 * Living Script Studio: Continuous-scroll interactive PDF reader with selectable text layer,
 * rectangular diagram snipping (direct to Image Occlusion or flashcard), bidirectional source
 * anchors (`Card.sourceRef`), saved highlights, zoom & side-panel controls, and a live 0-token
 * FSRS mastery heatmap per page.
 */
import { useEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  aiConfig,
  complete,
  explainTerm,
  hasKey,
  imagesRejected,
  LANG_RULE,
  parseJson,
  supportsImages,
} from '../lib/ai';
import { mediaPutMany } from '../lib/db';
import { deckFileBlob, pdfFiles, removeDeckFile } from '../lib/deckFiles';
import { toBase64 } from '../lib/desktop';
import { openPdf, type PdfTextSpan } from '../lib/files';
import { cleanCardText, pageMasteryHeatmap, type PageHeat } from '../lib/interference';
import {
  addCards,
  addCourseNote,
  addDeckHighlight,
  removeDeckHighlight,
  type CardSourceRef,
  type Deck,
} from '../lib/store';
import { notify } from '../lib/undo';
import { uid } from '../lib/util';
import { IconBulb, IconCards, IconCheck, IconChevron, IconClose, IconDoc, IconNote, IconPlus, IconSidebar, IconSparkle, IconTrash } from './Icons';
import { Markdown } from './Markdown';
import { Modal } from './Modal';
import { OcclusionEditor } from './OcclusionEditor';
import { storeImage } from './RichField';
import { RsvpOverlay } from './RsvpOverlay';

type OpenedPdf = Awaited<ReturnType<typeof openPdf>>;
type Rect = { x: number; y: number; w: number; h: number };
type HighlightEntry = NonNullable<Deck['highlights']>[number];
type HighlightBand = { key: string; x: number; y: number; w: number; h: number; color: string; text: string };

const WHITEBOARD_HANDOFF_KEY = 'merkora.whiteboard.handoff';
const WHITEBOARD_HANDOFF_EVENT = 'merkora:whiteboard-handoff';

const HL_STYLES: Record<string, { bg: string; glow: string; line: string }> = {
  yellow: { bg: 'rgba(250, 204, 21, 0.34)', glow: '0 0 8px rgba(250, 204, 21, 0.42)', line: 'rgba(234, 179, 8, 0.78)' },
  green: { bg: 'rgba(34, 197, 94, 0.28)', glow: '0 0 8px rgba(34, 197, 94, 0.36)', line: 'rgba(22, 163, 74, 0.72)' },
  blue: { bg: 'rgba(59, 130, 246, 0.26)', glow: '0 0 8px rgba(59, 130, 246, 0.36)', line: 'rgba(37, 99, 235, 0.72)' },
  pink: { bg: 'rgba(236, 72, 153, 0.26)', glow: '0 0 8px rgba(236, 72, 153, 0.36)', line: 'rgba(219, 39, 119, 0.72)' },
};

function normMatchText(s: string): string {
  return s.toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Projects saved text highlights onto PDF text-layer spans and merges adjacent spans per line into glowing bands. */
function computeHighlightBands(spans: PdfTextSpan[], highlights: HighlightEntry[]): HighlightBand[] {
  if (!spans.length || !highlights.length) return [];

  const indexed: Array<{ sp: PdfTextSpan; start: number; end: number; norm: string }> = [];
  let cursor = 0;
  for (const sp of spans) {
    const norm = normMatchText(sp.str);
    if (!norm) continue;
    if (cursor > 0) cursor += 1;
    const start = cursor;
    cursor += norm.length;
    indexed.push({ sp, start, end: cursor, norm });
  }
  const full = indexed.map((it) => it.norm).join(' ');
  if (!full) return [];

  const out: HighlightBand[] = [];
  for (const hl of highlights) {
    const needle = normMatchText(hl.text);
    if (needle.length < 2) continue;

    let matchedSpans: PdfTextSpan[] = [];
    let pos = full.indexOf(needle);
    let matchLen = needle.length;

    if (pos < 0 && needle.length > 36) {
      const prefix = needle.slice(0, 36);
      pos = full.indexOf(prefix);
      matchLen = Math.min(needle.length, full.length - Math.max(0, pos));
    }

    if (pos >= 0) {
      const matchEnd = pos + matchLen;
      matchedSpans = indexed
        .filter((it) => it.end > pos && it.start < matchEnd)
        .map((it) => it.sp);
    } else {
      const tokens = needle.split(' ').filter((t) => t.length >= 4);
      if (tokens.length > 0) {
        const tokenSet = new Set(tokens.slice(0, 12));
        matchedSpans = indexed
          .filter((it) => it.norm.split(' ').some((w) => tokenSet.has(w)))
          .map((it) => it.sp);
      }
    }

    if (!matchedSpans.length) continue;

    const sorted = [...matchedSpans].sort((a, b) => (Math.abs(a.y - b.y) < 0.012 ? a.x - b.x : a.y - b.y));
    const merged: Rect[] = [];
    for (const sp of sorted) {
      const prev = merged[merged.length - 1];
      if (prev && Math.abs(sp.y - prev.y) <= Math.max(0.015, prev.h * 0.85)) {
        const right = Math.max(prev.x + prev.w, sp.x + sp.w);
        const bottom = Math.max(prev.y + prev.h, sp.y + sp.h);
        prev.x = Math.min(prev.x, sp.x);
        prev.y = Math.min(prev.y, sp.y);
        prev.w = right - prev.x;
        prev.h = bottom - prev.y;
      } else {
        merged.push({ x: sp.x, y: sp.y, w: sp.w, h: sp.h });
      }
    }

    merged.forEach((box, idx) => {
      out.push({
        key: `${hl.id}-${idx}`,
        x: Math.max(0, box.x - 0.003),
        y: Math.max(0, box.y - 0.002),
        w: Math.min(1, box.w + 0.006),
        h: Math.min(1, Math.max(0.014, box.h + 0.004)),
        color: hl.color || 'yellow',
        text: hl.text,
      });
    });
  }
  return out;
}

const HEAT_LABEL: Record<PageHeat['level'], string> = {
  none: 'Noch keine Karten',
  weak: 'Schwach / Problemkarten',
  mid: 'Im Aufbau',
  strong: 'Sitzt sicher',
};

export function PdfStudio({
  deck,
  initialFileId,
  initialPage = 1,
  onStudyCards,
  onBack,
}: {
  deck: Deck;
  initialFileId?: string;
  initialPage?: number;
  onStudyCards?: (ids: string[], label: string) => void;
  onBack?: () => void;
}) {
  const navigate = useNavigate();
  const files = pdfFiles(deck.files);
  const [curId, setCurId] = useState(initialFileId ?? files[0]?.id);
  const file = files.find((f) => f.id === curId) ?? files[0];

  useEffect(() => {
    if (initialFileId) setCurId(initialFileId);
  }, [initialFileId]);

  const [pdf, setPdf] = useState<OpenedPdf | null>(null);
  const [status, setStatus] = useState<'loading' | 'ok' | 'missing' | 'error'>('loading');
  const [page, setPage] = useState(initialPage);
  const [zoom, setZoom] = useState(100);
  const [sideOpen, setSideOpen] = useState(true);
  const [sideScope, setSideScope] = useState<'page' | 'all'>('page');
  const [pageUrls, setPageUrls] = useState<Record<number, string>>({});
  const [pageSpans, setPageSpans] = useState<Record<number, PdfTextSpan[]>>({});
  const [tool, setTool] = useState<'select' | 'snip'>('select');
  const [onlyWeak, setOnlyWeak] = useState(false);
  const [showAllCards, setShowAllCards] = useState(false);
  const [rsvpSession, setRsvpSession] = useState<{ text: string; startPage: number } | null>(null);
  const [rsvpBusy, setRsvpBusy] = useState(false);
  const [wbBusy, setWbBusy] = useState(false);

  // Multi-page selection & quick actions
  const [selected, setSelected] = useState<{ text: string; page: number } | null>(null);
  const [quickCard, setQuickCard] = useState<{
    page: number;
    front: string;
    back: string;
    excerpt: string;
    imageId?: string;
    imageUrl?: string;
  } | null>(null);
  const [occlusionImg, setOcclusionImg] = useState<{ id: string; url: string; page: number } | null>(null);
  const [pipNote, setPipNote] = useState<{
    excerpt: string;
    page: number;
    text: string;
    busy: boolean;
    error: string;
    imageId?: string;
    imageUrl?: string;
    savedCard?: boolean;
    savedNote?: boolean;
  } | null>(null);
  const [askRemove, setAskRemove] = useState(false);

  // Snip drag state scoped to a page
  const snipStart = useRef<{ page: number; x: number; y: number; el: HTMLElement } | null>(null);
  const [snipDraft, setSnipDraft] = useState<{ page: number; rect: Rect } | null>(null);
  const [snipReady, setSnipReady] = useState<{ img: { id: string; url: string }; dataUrl: string; rect: Rect; page: number } | null>(null);
  const [snipBusy, setSnipBusy] = useState(false);
  const [snipAiBusy, setSnipAiBusy] = useState<'explain' | 'card' | null>(null);

  // Scroll & render orchestration
  const scrollRef = useRef<HTMLDivElement>(null);
  const pendingRef = useRef(new Set<string>());
  const renderQueueRef = useRef<Promise<void>>(Promise.resolve());
  const urlsRef = useRef<Record<number, string>>({});
  const scrollRafRef = useRef<number | null>(null);

  useEffect(() => {
    urlsRef.current = pageUrls;
  }, [pageUrls]);

  // Open selected PDF and reset caches cleanly
  useEffect(() => {
    if (!file) return;
    let alive = true;
    let opened: OpenedPdf | null = null;
    pendingRef.current.clear();
    Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    urlsRef.current = {};
    setPageUrls({});
    setPageSpans({});
    setStatus('loading');
    setPdf(null);
    setSelected(null);
    setSnipReady(null);
    setSnipDraft(null);
    setPipNote(null);
    setAskRemove(false);
    setPage(initialFileId === file.id ? initialPage : 1);

    void (async () => {
      try {
        const blob = await deckFileBlob(file.id);
        if (!blob) {
          if (alive) setStatus('missing');
          return;
        }
        opened = await openPdf(blob);
        if (!alive) {
          opened.close();
          return;
        }
        setPdf(opened);
        setPage((p) => Math.max(1, Math.min(opened!.pages, p)));
        setStatus('ok');
      } catch {
        if (alive) setStatus('error');
      }
    })();

    return () => {
      alive = false;
      opened?.close();
    };
  }, [file?.id, initialFileId, initialPage]);

  useEffect(() => {
    return () => {
      Object.values(urlsRef.current).forEach((u) => URL.revokeObjectURL(u));
    };
  }, []);

  const totalPages = pdf?.pages ?? 0;

  // Lazy-render visible & nearby pages cleanly through a serialized queue so fast scrolling never races pdf.js
  useEffect(() => {
    const root = scrollRef.current;
    if (!pdf || !file || !root || totalPages <= 0) return;
    let alive = true;
    const renderWidth = zoom > 115 ? 1800 : 1400;

    const enqueuePage = (n: number) => {
      const key = `${file.id}:${n}:${renderWidth}`;
      if (pendingRef.current.has(key)) return;
      pendingRef.current.add(key);

      renderQueueRef.current = renderQueueRef.current.then(async () => {
        if (!alive) return;
        try {
          if (!urlsRef.current[n] || renderWidth > 1400) {
            const blob = await pdf.render(n, renderWidth);
            if (!alive) return;
            const nextUrl = URL.createObjectURL(blob);
            setPageUrls((prev) => {
              if (prev[n]) URL.revokeObjectURL(prev[n]);
              return { ...prev, [n]: nextUrl };
            });
          }
          const spans = await pdf.getPageTextItems(n).catch(() => []);
          if (alive) {
            setPageSpans((prev) => (prev[n] ? prev : { ...prev, [n]: spans }));
          }
        } catch {
          pendingRef.current.delete(key);
        }
      });
    };

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const n = Number((entry.target as HTMLElement).dataset.page);
          if (n >= 1 && n <= totalPages) enqueuePage(n);
        }
      },
      { root, rootMargin: '700px 0px', threshold: 0.01 },
    );

    root.querySelectorAll<HTMLElement>('[data-page]').forEach((el) => io.observe(el));
    enqueuePage(Math.max(1, Math.min(totalPages, initialFileId === file.id ? initialPage : 1)));

    return () => {
      alive = false;
      io.disconnect();
    };
  }, [pdf, file?.id, totalPages, zoom, initialFileId, initialPage]);

  // Scroll to initialPage once when opening a specific source page
  useEffect(() => {
    if (!pdf || !scrollRef.current || initialPage <= 1) return;
    const root = scrollRef.current;
    const target = root.querySelector<HTMLElement>(`[data-page="${Math.min(pdf.pages, initialPage)}"]`);
    if (target) {
      const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
      root.scrollTop = Math.max(0, top - 10);
    }
  }, [pdf, initialPage]);

  const heatmap = useMemo(
    () => (totalPages ? pageMasteryHeatmap(deck.cards, totalPages, deck.source, file?.id) : []),
    [deck.cards, deck.source, totalPages, file?.id],
  );
  const weakPages = useMemo(() => heatmap.filter((h) => h.level === 'weak'), [heatmap]);
  const weakCardIds = useMemo(() => [...new Set(weakPages.flatMap((h) => h.cardIds))], [weakPages]);
  const currentHeat = heatmap[page - 1];

  const allFileCards = useMemo(
    () => deck.cards.filter((c) => c.sourceRef?.fileId === file?.id),
    [deck.cards, file?.id],
  );
  const pageCards = useMemo(() => {
    if (!currentHeat?.cardIds.length) return [];
    const set = new Set(currentHeat.cardIds);
    return deck.cards.filter((c) => set.has(c.id));
  }, [currentHeat, deck.cards]);
  const shownCards = sideScope === 'all' ? allFileCards : pageCards;

  const pageHighlights = useMemo(
    () => (deck.highlights ?? []).filter((h) => h.fileId === file?.id && (sideScope === 'all' || h.page === page)),
    [deck.highlights, file?.id, page, sideScope],
  );

  const highlightsByPage = useMemo(() => {
    const map = new Map<number, HighlightEntry[]>();
    for (const h of deck.highlights ?? []) {
      if (h.fileId !== file?.id) continue;
      const list = map.get(h.page);
      if (list) list.push(h);
      else map.set(h.page, [h]);
    }
    return map;
  }, [deck.highlights, file?.id]);

  useEffect(() => {
    setShowAllCards(false);
  }, [file?.id, sideScope, page]);

  if (!file) return null;

  const scrollToPage = (n: number) => {
    if (!totalPages) return;
    const clamped = Math.max(1, Math.min(totalPages, n));
    setPage(clamped);
    const root = scrollRef.current;
    const target = root?.querySelector<HTMLElement>(`[data-page="${clamped}"]`);
    if (root && target) {
      const top = target.getBoundingClientRect().top - root.getBoundingClientRect().top + root.scrollTop;
      root.scrollTo({ top: Math.max(0, top - 10), behavior: 'smooth' });
    }
  };

  const handleStreamScroll = () => {
    if (scrollRafRef.current !== null) return;
    scrollRafRef.current = window.requestAnimationFrame(() => {
      scrollRafRef.current = null;
      const root = scrollRef.current;
      if (!root) return;
      const rootRect = root.getBoundingClientRect();
      const focusY = root.scrollTop + root.clientHeight * 0.28;
      let bestPage = page;
      let bestDist = Infinity;
      root.querySelectorAll<HTMLElement>('[data-page]').forEach((el) => {
        const n = Number(el.dataset.page);
        const top = el.getBoundingClientRect().top - rootRect.top + root.scrollTop;
        const bottom = top + el.offsetHeight;
        const dist = focusY >= top && focusY <= bottom ? 0 : Math.min(Math.abs(focusY - top), Math.abs(focusY - bottom));
        if (dist < bestDist) {
          bestDist = dist;
          bestPage = n;
        }
      });
      if (bestPage !== page) setPage(bestPage);
    });
  };

  const sourceRefFor = (p: number, excerpt?: string): CardSourceRef => ({
    fileId: file.id,
    fileName: file.name,
    page: p,
    ...(excerpt ? { excerpt: excerpt.slice(0, 220) } : {}),
  });

  const readSelection = (p: number) => {
    const sel = window.getSelection()?.toString().replace(/\s+/g, ' ').trim() ?? '';
    if (sel.length >= 3) {
      setPage(p);
      setSelected({ text: sel, page: p });
    }
  };

  const relPos = (e: PointerEvent<HTMLElement>, el: HTMLElement) => {
    const b = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (e.clientX - b.left) / b.width)),
      y: Math.max(0, Math.min(1, (e.clientY - b.top) / b.height)),
    };
  };

  const onSnipDown = (e: PointerEvent<HTMLDivElement>, p: number) => {
    if (tool !== 'snip') return;
    e.preventDefault();
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    const pos = relPos(e, el);
    snipStart.current = { page: p, x: pos.x, y: pos.y, el };
    setPage(p);
    setSnipReady(null);
    setSnipDraft({ page: p, rect: { x: pos.x, y: pos.y, w: 0, h: 0 } });
  };

  const onSnipMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = snipStart.current;
    if (!s) return;
    const pos = relPos(e, s.el);
    setSnipDraft({
      page: s.page,
      rect: {
        x: Math.min(s.x, pos.x),
        y: Math.min(s.y, pos.y),
        w: Math.abs(pos.x - s.x),
        h: Math.abs(pos.y - s.y),
      },
    });
  };

  const onSnipUp = async () => {
    const draft = snipDraft;
    snipStart.current = null;
    setSnipDraft(null);
    if (!draft || draft.rect.w < 0.03 || draft.rect.h < 0.03 || !pdf) return;
    setSnipBusy(true);
    try {
      const blob = await pdf.cropPageRect(draft.page, draft.rect, 1600);
      const dataUrl = `data:image/jpeg;base64,${toBase64(new Uint8Array(await blob.arrayBuffer()))}`;
      const stored = await storeImage(new File([blob], `folie-${draft.page}.jpg`, { type: 'image/jpeg' }));
      setSnipReady({ img: stored, dataUrl, rect: draft.rect, page: draft.page });
    } finally {
      setSnipBusy(false);
    }
  };

  const openQuickCardFromSelection = (asCloze: boolean) => {
    if (!selected) return;
    const txt = selected.text.trim();
    if (!txt) return;
    if (asCloze) {
      const words = txt.split(/\s+/);
      const mid =
        words.length > 4
          ? `${words.slice(0, 2).join(' ')} {{c1::${words.slice(2, Math.min(words.length, 6)).join(' ')}}} ${words.slice(6).join(' ')}`.trim()
          : `{{c1::${txt}}}`;
      setQuickCard({ page: selected.page, front: mid, back: txt, excerpt: txt });
    } else {
      setQuickCard({ page: selected.page, front: '', back: txt, excerpt: txt });
    }
  };

  const saveQuickCard = () => {
    if (!quickCard) return;
    const front = quickCard.front.trim();
    const back = quickCard.back.trim();
    if (!front || !back) return;
    const sRef = sourceRefFor(quickCard.page, quickCard.excerpt);
    if (quickCard.imageId) {
      const htmlFront = `${front}<div class="card-img"><img data-media="${quickCard.imageId}"></div>`;
      addCards(deck.id, [{ front: htmlFront, back, html: true, sourceRef: sRef }]);
    } else {
      addCards(deck.id, [{ front, back, sourceRef: sRef }]);
    }
    setQuickCard(null);
    setSelected(null);
    setSnipReady(null);
  };

  const askPipSelection = async () => {
    if (!selected || !hasKey('chat')) return;
    const { text: excerpt, page: selPage } = selected;
    setSideOpen(true);
    setPipNote({ excerpt, page: selPage, text: '', busy: true, error: '' });
    try {
      const text = await explainTerm(excerpt.slice(0, 120), `Seite ${selPage} (${file.name})`, deck.name, excerpt);
      setPipNote({ excerpt, page: selPage, text, busy: false, error: '' });
    } catch (e) {
      setPipNote({ excerpt, page: selPage, text: '', busy: false, error: (e as Error).message });
    }
  };

  const pageTextFor = (p: number) =>
    (pageSpans[p] ?? [])
      .map((s) => s.str)
      .join(' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 1800);

  const openRsvpFromPage = async () => {
    if (!pdf || rsvpBusy) return;
    setRsvpBusy(true);
    try {
      const startP = Math.max(1, Math.min(totalPages, page));
      const endP = Math.min(totalPages, startP + 9);
      const chunks: string[] = [];
      for (let p = startP; p <= endP; p++) {
        let spans = pageSpans[p];
        if (!spans) {
          spans = await pdf.getPageTextItems(p).catch(() => []);
          if (spans.length) setPageSpans((prev) => (prev[p] ? prev : { ...prev, [p]: spans! }));
        }
        const txt = spans.map((s) => s.str).join(' ').replace(/\s+/g, ' ').trim();
        if (txt) chunks.push(txt);
      }
      const joined = chunks.join('\n\n').trim();
      if (!joined) {
        notify(`Auf Seite ${startP} wurde kein lesbarer Text für den RSVP-Modus gefunden.`);
        return;
      }
      setRsvpSession({ text: joined, startPage: startP });
    } finally {
      setRsvpBusy(false);
    }
  };

  const sendToWhiteboard = async (opts?: { dataUrl?: string; page?: number; label?: string }) => {
    if (!pdf || wbBusy) return;
    const targetPage = opts?.page ?? page;
    setWbBusy(true);
    try {
      let blob: Blob;
      if (opts?.dataUrl) {
        blob = await (await fetch(opts.dataUrl)).blob();
      } else {
        blob = await pdf.render(targetPage, 1400);
      }
      const mediaId = `wb_pdf_${uid()}`;
      const baseTitle = file.name.replace(/\.pdf$/i, '');
      const title = opts?.label ?? `${baseTitle} (S. ${targetPage})`;
      await mediaPutMany([
        {
          id: mediaId,
          rec: {
            blob,
            name: `pdf-s${targetPage}.jpg`,
            type: blob.type || 'image/jpeg',
          },
        },
      ]);
      const payload = {
        mediaId,
        title,
        deckId: deck.id,
        fileName: file.name,
        page: targetPage,
        createdAt: Date.now(),
      };
      try {
        sessionStorage.setItem(WHITEBOARD_HANDOFF_KEY, JSON.stringify(payload));
      } catch {
        /* ignore storage quota errors */
      }
      window.dispatchEvent(new CustomEvent(WHITEBOARD_HANDOFF_EVENT, { detail: payload }));
      notify(`Seite ${targetPage} ans Whiteboard übergeben …`);
      navigate('/tools?tab=whiteboard');
    } catch (e) {
      notify(`Whiteboard-Übergabe fehlgeschlagen: ${(e as Error).message}`);
    } finally {
      setWbBusy(false);
    }
  };

  const askPipSnip = async () => {
    if (!snipReady || !hasKey('chat')) return;
    const { img, dataUrl, page: snipPage } = snipReady;
    const vision = supportsImages(aiConfig('chat'));
    const pText = pageTextFor(snipPage);
    setSideOpen(true);
    setSnipAiBusy('explain');
    setPipNote({
      excerpt: `Bildausschnitt S. ${snipPage} (${file.name})`,
      page: snipPage,
      text: '',
      busy: true,
      error: '',
      imageId: img.id,
      imageUrl: img.url,
    });
    if (!vision) {
      setSnipAiBusy(null);
      setPipNote({
        excerpt: `Bildausschnitt S. ${snipPage} (${file.name})`,
        page: snipPage,
        text: '',
        busy: false,
        error: 'Das aktuelle Chat-Modell unterstützt keine Bilder. Wechsle auf ein Vision-Modell (z. B. Gemini Flash, Claude oder GPT-4o/4.1).',
        imageId: img.id,
        imageUrl: img.url,
      });
      return;
    }
    try {
      const prompt = `Erkläre diesen Bildausschnitt (Diagramm, Formel, Grafik oder Tabelle) von Seite ${snipPage} aus „${file.name}“ (Deck „${deck.name}“) klar, strukturiert und prüfungsorientiert in 3–6 kurzen Sätzen bzw. Stichpunkten mit einem Merksatz.${pText ? `\n\nTextkontext dieser Seite:\n${pText}` : ''}`;
      const text = await complete([{ role: 'user', content: prompt, images: [dataUrl] }], {
        system: `Du bist Pip, ein anschaulicher, fachkundiger Lerntutor. ${LANG_RULE}`,
        maxTokens: 900,
        purpose: 'chat',
      });
      setPipNote({
        excerpt: `Bildausschnitt S. ${snipPage} (${file.name})`,
        page: snipPage,
        text,
        busy: false,
        error: '',
        imageId: img.id,
        imageUrl: img.url,
      });
    } catch (e) {
      const msg = imagesRejected(e)
        ? 'Dieses KI-Modell lehnt Bildeingaben ab. Wähle ein Vision-Modell (z. B. Gemini Flash, Claude oder GPT-4o/4.1).'
        : (e as Error).message;
      setPipNote({
        excerpt: `Bildausschnitt S. ${snipPage} (${file.name})`,
        page: snipPage,
        text: '',
        busy: false,
        error: msg,
        imageId: img.id,
        imageUrl: img.url,
      });
    } finally {
      setSnipAiBusy(null);
    }
  };

  const makeAiCardFromSnip = async () => {
    if (!snipReady || !hasKey('gen')) return;
    const { img, dataUrl, page: snipPage } = snipReady;
    const vision = supportsImages(aiConfig('gen'));
    if (!vision) {
      notify('Für KI-Karten aus Bildausschnitten wird ein Vision-Modell benötigt (z. B. Gemini Flash, Claude oder GPT-4o/4.1).');
      return;
    }
    const pText = pageTextFor(snipPage);
    setSnipAiBusy('card');
    try {
      const raw = await complete(
        [
          {
            role: 'user',
            content: `Erstelle genau EINE präzise, prüfungsorientierte Karteikarte zu diesem Bildausschnitt von Seite ${snipPage} aus „${file.name}“ (Deck „${deck.name}“).
Vorderseite ("front"): konkrete Frage, die sich auf die Abbildung/Formel/Grafik bezieht.
Rückseite ("back"): klare, vollständige Antwort (2–4 Sätze oder knappe Stichpunkte, Schlüsselbegriffe **fett**).${pText ? `\n\nTextkontext dieser Seite:\n${pText}` : ''}`,
            images: [dataUrl],
          },
        ],
        {
          system: `Du bist ein erfahrener Lerncoach. ${LANG_RULE}\nAntworte ausschließlich als gültiges JSON: {"front":"...","back":"..."}`,
          maxTokens: 900,
          json: true,
          purpose: 'gen',
        },
      );
      const parsed = parseJson<{ front?: string; back?: string }>(raw);
      const front = String(parsed.front ?? '').trim() || `Erkläre diese Abbildung (S. ${snipPage}):`;
      const back = String(parsed.back ?? '').trim();
      setQuickCard({
        page: snipPage,
        front,
        back,
        excerpt: `Abbildung S. ${snipPage}`,
        imageId: img.id,
        imageUrl: img.url,
      });
    } catch (e) {
      const msg = imagesRejected(e)
        ? 'Dieses Modell unterstützt keine Bildeingaben – wechsle auf ein Vision-Modell (z. B. Gemini Flash, Claude, GPT-4o).'
        : (e as Error).message;
      notify(`KI-Karte fehlgeschlagen: ${msg}`);
    } finally {
      setSnipAiBusy(null);
    }
  };

  const savePipNoteAsCard = () => {
    if (!pipNote || pipNote.busy || pipNote.error || !pipNote.text.trim()) return;
    const cleanBack = pipNote.text.replace(/^#+\s*/gm, '').trim();
    const baseFront = pipNote.imageId
      ? `Erkläre diese Abbildung (S. ${pipNote.page}):`
      : `Erkläre (S. ${pipNote.page}): ${pipNote.excerpt.slice(0, 96)}${pipNote.excerpt.length > 96 ? '…' : ''}`;
    const sRef = sourceRefFor(pipNote.page, pipNote.excerpt);
    if (pipNote.imageId) {
      const htmlFront = `${baseFront}<div class="card-img"><img data-media="${pipNote.imageId}"></div>`;
      addCards(deck.id, [{ front: htmlFront, back: cleanBack, html: true, tags: ['Pip'], sourceRef: sRef }]);
    } else {
      addCards(deck.id, [{ front: baseFront, back: cleanBack, tags: ['Pip'], sourceRef: sRef }]);
    }
    setPipNote((cur) => (cur ? { ...cur, savedCard: true } : null));
    notify(`Als Karte zu S. ${pipNote.page} gespeichert`);
  };

  const savePipNoteToCourseNote = () => {
    if (!pipNote || pipNote.busy || pipNote.error || !pipNote.text.trim()) return;
    const baseTitle = file.name.replace(/\.pdf$/i, '');
    addCourseNote(deck.courseId, {
      title: `Pip: ${baseTitle} (S. ${pipNote.page})`,
      mode: 'markdown',
      body: `### [[${file.name}#p${pipNote.page}]] (Seite ${pipNote.page})\n> ${pipNote.excerpt}\n\n${pipNote.text.trim()}`,
    });
    setPipNote((cur) => (cur ? { ...cur, savedNote: true } : null));
    notify('Erklärung als Kurs-Notiz gespeichert');
  };

  const visibleRail = onlyWeak ? heatmap.filter((h) => h.level === 'weak') : heatmap;
  const pageNumbers = useMemo(() => Array.from({ length: totalPages }, (_, i) => i + 1), [totalPages]);

  return (
    <div className="pdf-studio">
      {/* Compact Studio Control Bar */}
      <div className="pdf-studio-bar">
        {onBack && (
          <button type="button" className="btn ghost sm" onClick={onBack}>
            ← Alle Dateien
          </button>
        )}

        {files.length > 1 ? (
          <select className="input sm pdf-file-select" value={file.id} onChange={(e) => setCurId(e.target.value)} aria-label="PDF wählen">
            {files.map((f) => (
              <option key={f.id} value={f.id}>
                {f.name}
              </option>
            ))}
          </select>
        ) : (
          <span className="pdf-studio-name" title={file.name}>
            <IconDoc size={15} /> {file.name}
          </span>
        )}

        <div className="seg compact" role="radiogroup" aria-label="Werkzeug">
          <button type="button" className={tool === 'select' ? 'on' : ''} onClick={() => setTool('select')}>
            Text wählen
          </button>
          <button type="button" className={tool === 'snip' ? 'on' : ''} onClick={() => setTool('snip')}>
            Ausschnitt (Snip)
          </button>
        </div>

        <span className="grow" />

        {status === 'ok' && totalPages > 0 && (
          <>
            <button
              type="button"
              className="btn outline sm"
              disabled={rsvpBusy}
              onClick={() => void openRsvpFromPage()}
              title={`Text ab Seite ${page} im fokussierten RSVP-Lesemodus lesen`}
            >
              ⚡ {rsvpBusy ? 'Lädt …' : `Ab S. ${page} im RSVP lesen`}
            </button>
            <button
              type="button"
              className="btn outline sm"
              disabled={wbBusy}
              onClick={() => void sendToWhiteboard({ page })}
              title={`Aktuelle Seite ${page} als annotierbaren Hintergrund ins Whiteboard senden`}
            >
              🎨 {wbBusy ? 'Sendet …' : 'Ausschnitt aufs Whiteboard'}
            </button>
          </>
        )}

        {weakCardIds.length > 0 && onStudyCards && (
          <button
            type="button"
            className="btn outline sm"
            onClick={() => onStudyCards(weakCardIds, `Schwache Seiten · ${file.name}`)}
            title={`${weakPages.length} Seiten mit niedrigem FSRS-Stand`}
          >
            Schwache Seiten ({weakCardIds.length})
          </button>
        )}

        <div className="pdf-zoom" aria-label="Zoom">
          <button
            type="button"
            className="icon-btn sm"
            aria-label="Verkleinern"
            disabled={zoom <= 70}
            onClick={() => setZoom((z) => Math.max(70, z - 15))}
          >
            −
          </button>
          <button type="button" className="btn ghost sm" onClick={() => setZoom(100)} title="Zurück auf 100 %">
            {zoom} %
          </button>
          <button
            type="button"
            className="icon-btn sm"
            aria-label="Vergrößern"
            disabled={zoom >= 160}
            onClick={() => setZoom((z) => Math.min(160, z + 15))}
          >
            +
          </button>
        </div>

        <div className="pdf-pager">
          <button type="button" className="icon-btn sm" aria-label="Vorherige Seite" disabled={page <= 1} onClick={() => scrollToPage(page - 1)}>
            <IconChevron size={14} style={{ transform: 'rotate(180deg)' }} />
          </button>
          <span className="small muted">
            S. {page} / {totalPages || '…'}
          </span>
          <button type="button" className="icon-btn sm" aria-label="Nächste Seite" disabled={page >= totalPages} onClick={() => scrollToPage(page + 1)}>
            <IconChevron size={14} />
          </button>
        </div>

        <button
          type="button"
          className={`icon-btn sm${sideOpen ? ' on' : ''}`}
          title={sideOpen ? 'Karten-Leiste ausblenden' : 'Karten-Leiste einblenden'}
          aria-label="Karten-Leiste umschalten"
          onClick={() => setSideOpen((v) => !v)}
        >
          <IconSidebar size={15} />
        </button>

        {askRemove ? (
          <span className="row-gap">
            <button
              type="button"
              className="btn danger sm"
              onClick={() => {
                const nextOther = files.find((x) => x.id !== file.id);
                void removeDeckFile(deck.id, file.id);
                if (nextOther) setCurId(nextOther.id);
                else onBack?.();
              }}
            >
              Entfernen
            </button>
            <button type="button" className="btn ghost sm" onClick={() => setAskRemove(false)}>
              Abbrechen
            </button>
          </span>
        ) : (
          <button type="button" className="icon-btn sm" title="PDF entfernen" aria-label="PDF entfernen" onClick={() => setAskRemove(true)}>
            <IconTrash size={14} />
          </button>
        )}
      </div>

      {/* Floating selection / snip action bar */}
      {selected && tool === 'select' && (
        <div className="pdf-action-bar" role="region" aria-label="Aktionen für markierten Text">
          <span className="pdf-action-quote" title={selected.text}>
            S. {selected.page} · „{selected.text.slice(0, 72)}{selected.text.length > 72 ? '…' : ''}“
          </span>
          <div className="row-gap">
            <button type="button" className="btn primary sm" onClick={() => openQuickCardFromSelection(false)}>
              <IconPlus size={13} /> Karte
            </button>
            <button type="button" className="btn outline sm" onClick={() => openQuickCardFromSelection(true)}>
              Lückentext
            </button>
            <button
              type="button"
              className="btn outline sm"
              onClick={() => {
                addDeckHighlight(deck.id, { fileId: file.id, page: selected.page, text: selected.text, color: 'yellow' });
                setSelected(null);
              }}
            >
              Markieren
            </button>
            {hasKey('chat') && (
              <button type="button" className="btn ghost sm" onClick={() => void askPipSelection()}>
                <IconSparkle size={13} /> Pip fragen
              </button>
            )}
            <button type="button" className="icon-btn sm" aria-label="Auswahl schließen" onClick={() => setSelected(null)}>
              <IconClose size={13} />
            </button>
          </div>
        </div>
      )}

      {snipReady && (
        <div className="pdf-action-bar" role="region" aria-label="Aktionen für Bildausschnitt">
          <img src={snipReady.img.url} alt="Ausschnitt" className="pdf-snip-thumb" />
          <span className="small">Ausschnitt von Seite {snipReady.page} bereit</span>
          <span className="grow" />
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            {hasKey('chat') && (
              <button
                type="button"
                className="btn outline sm"
                disabled={snipAiBusy !== null}
                title={
                  supportsImages(aiConfig('chat'))
                    ? 'Pip erklärt dieses Diagramm oder diese Formel direkt anhand des Bildausschnitts'
                    : 'Benötigt ein Vision-fähiges KI-Modell'
                }
                onClick={() => void askPipSnip()}
              >
                <IconBulb size={13} /> {snipAiBusy === 'explain' ? 'Pip schaut …' : 'Pip erklären lassen'}
              </button>
            )}
            {hasKey('gen') && (
              <button
                type="button"
                className="btn primary sm"
                disabled={snipAiBusy !== null}
                title={
                  supportsImages(aiConfig('gen'))
                    ? 'KI generiert Frage & Antwort automatisch aus dem Bildausschnitt'
                    : 'Benötigt ein Vision-fähiges KI-Modell'
                }
                onClick={() => void makeAiCardFromSnip()}
              >
                <IconSparkle size={13} /> {snipAiBusy === 'card' ? 'Erstellt Karte …' : 'KI-Karte aus Ausschnitt'}
              </button>
            )}
            <button type="button" className="btn outline sm" onClick={() => setOcclusionImg({ ...snipReady.img, page: snipReady.page })}>
              Bildverdeckung
            </button>
            <button
              type="button"
              className="btn outline sm"
              disabled={wbBusy}
              onClick={() =>
                void sendToWhiteboard({
                  dataUrl: snipReady.dataUrl,
                  page: snipReady.page,
                  label: `${file.name.replace(/\.pdf$/i, '')} · Ausschnitt S. ${snipReady.page}`,
                })
              }
            >
              🎨 Ausschnitt aufs Whiteboard
            </button>
            <button
              type="button"
              className="btn ghost sm"
              onClick={() =>
                setQuickCard({
                  page: snipReady.page,
                  front: `Beschreibe diese Abbildung (S. ${snipReady.page}):`,
                  back: '',
                  excerpt: `Abbildung S. ${snipReady.page}`,
                  imageId: snipReady.img.id,
                  imageUrl: snipReady.img.url,
                })
              }
            >
              Als Bild-Karte
            </button>
            <button type="button" className="icon-btn sm" aria-label="Ausschnitt verwerfen" onClick={() => setSnipReady(null)}>
              <IconClose size={13} />
            </button>
          </div>
        </div>
      )}

      {status === 'missing' ? (
        <p className="muted small">Die PDF-Datei liegt nicht lokal auf diesem Gerät (nur der Text wurde synchronisiert).</p>
      ) : status === 'error' ? (
        <p className="form-error">Das PDF konnte nicht gerendert werden.</p>
      ) : status === 'loading' ? (
        <div className="pdf-stage-loading">
          <span className="spinner" />
        </div>
      ) : (
        <div className={`pdf-studio-grid${sideOpen ? '' : ' no-side'}`}>
          {/* Left Heatmap Page Rail */}
          <aside className="pdf-heat-rail" aria-label="Seiten-Heatmap">
            <div className="pdf-rail-head">
              <span className="small muted">Seiten ({totalPages})</span>
              {weakPages.length > 0 && (
                <button
                  type="button"
                  className={'chip sm' + (onlyWeak ? ' on' : '')}
                  onClick={() => setOnlyWeak((v) => !v)}
                  title="Nur schwache Seiten anzeigen"
                >
                  Rot ({weakPages.length})
                </button>
              )}
            </div>
            <div className="pdf-rail-list">
              {visibleRail.map((h) => (
                <button
                  key={h.page}
                  type="button"
                  className={`pdf-rail-item heat-${h.level}${h.page === page ? ' active' : ''}`}
                  onClick={() => scrollToPage(h.page)}
                  title={`Seite ${h.page}: ${HEAT_LABEL[h.level]}${h.avgRetention !== null ? ` (${h.avgRetention} %)` : ''}`}
                >
                  <i className={`heat-dot heat-${h.level}`} />
                  <b>S. {h.page}</b>
                  {h.cardIds.length > 0 && <span className="muted">{h.cardIds.length}</span>}
                </button>
              ))}
            </div>
          </aside>

          {/* Center Continuous-Scroll Full-Document PDF Stream */}
          <div className="pdf-stage-wrap">
            {tool === 'snip' && (
              <p className="pdf-tool-hint small muted">
                {snipBusy ? 'Ausschnitt wird erstellt …' : 'Ziehe ein Rechteck über ein Diagramm, eine Formel oder Abbildung auf beliebiger Seite.'}
              </p>
            )}
            <div ref={scrollRef} className="pdf-scroll-stream" onScroll={handleStreamScroll}>
              <div className="pdf-pages-inner" style={{ width: `${zoom}%` }}>
                {pageNumbers.map((p) => {
                  const pUrl = pageUrls[p];
                  const pSpans = pageSpans[p] ?? [];
                  const pDraft = snipDraft?.page === p ? snipDraft.rect : null;
                  const pHlList = highlightsByPage.get(p) ?? [];
                  const pHlBands = pHlList.length > 0 && pSpans.length > 0 ? computeHighlightBands(pSpans, pHlList) : [];
                  return (
                    <div key={p} data-page={p} className="pdf-page-slot">
                      <span className="pdf-page-badge">Seite {p} / {totalPages}</span>
                      <div
                        className={`pdf-stage${tool === 'snip' ? ' snip-mode' : ''}`}
                        onMouseUp={tool === 'select' ? () => readSelection(p) : undefined}
                        onPointerDown={(e) => onSnipDown(e, p)}
                        onPointerMove={onSnipMove}
                        onPointerUp={() => void onSnipUp()}
                      >
                        {pUrl ? (
                          <img src={pUrl} alt={`Seite ${p} · ${file.name}`} className="pdf-stage-img" draggable={false} />
                        ) : (
                          <div className="pdf-stage-loading pdf-page-placeholder">
                            <span className="spinner" />
                          </div>
                        )}

                        {pHlBands.length > 0 && (
                          <div
                            className="pdf-hl-overlay"
                            aria-hidden="true"
                            style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}
                          >
                            {pHlBands.map((band) => {
                              const st = HL_STYLES[band.color] ?? HL_STYLES.yellow;
                              return (
                                <span
                                  key={band.key}
                                  title={band.text}
                                  style={{
                                    position: 'absolute',
                                    left: `${band.x * 100}%`,
                                    top: `${band.y * 100}%`,
                                    width: `${band.w * 100}%`,
                                    height: `${band.h * 100}%`,
                                    background: st.bg,
                                    boxShadow: st.glow,
                                    borderBottom: `1.5px solid ${st.line}`,
                                    borderRadius: 3,
                                    mixBlendMode: 'multiply',
                                  }}
                                />
                              );
                            })}
                          </div>
                        )}

                        {tool === 'select' && pSpans.length > 0 && (
                          <div className="pdf-text-layer">
                            {pSpans.map((sp, i) => (
                              <span
                                key={i}
                                style={{
                                  left: `${sp.x * 100}%`,
                                  top: `${sp.y * 100}%`,
                                  width: `${sp.w * 100}%`,
                                  height: `${sp.h * 100}%`,
                                }}
                              >
                                {sp.str}{' '}
                              </span>
                            ))}
                          </div>
                        )}

                        {pDraft && (
                          <div
                            className="pdf-snip-box"
                            style={{
                              left: `${pDraft.x * 100}%`,
                              top: `${pDraft.y * 100}%`,
                              width: `${pDraft.w * 100}%`,
                              height: `${pDraft.h * 100}%`,
                            }}
                          />
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Collapsible Right Context Panel: Cards & Highlights */}
          {sideOpen && (
            <aside className="pdf-side-panel">
              <div className="pdf-side-section">
                <div className="row-gap between">
                  <b className="small">
                    {sideScope === 'all' ? `Alle Karten (${allFileCards.length})` : `Karten zu S. ${page}`}
                  </b>
                  {currentHeat?.avgRetention !== null && currentHeat?.avgRetention !== undefined && sideScope === 'page' && (
                    <span className={`heat-pill heat-${currentHeat.level}`}>{currentHeat.avgRetention} %</span>
                  )}
                </div>

                {allFileCards.length > 0 && (
                  <div className="seg compact cols-2" role="tablist" aria-label="Karten-Filter">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sideScope === 'page'}
                      className={sideScope === 'page' ? 'on' : ''}
                      onClick={() => setSideScope('page')}
                    >
                      S. {page} ({pageCards.length})
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={sideScope === 'all'}
                      className={sideScope === 'all' ? 'on' : ''}
                      onClick={() => setSideScope('all')}
                    >
                      Alle ({allFileCards.length})
                    </button>
                  </div>
                )}

                {shownCards.length ? (
                  <>
                    <ul className="pdf-card-list">
                      {(showAllCards ? shownCards : shownCards.slice(0, 12)).map((c) => (
                        <li key={c.id} className="pdf-card-item">
                          <button
                            type="button"
                            className="pdf-card-jump"
                            onClick={() => c.sourceRef?.page && scrollToPage(c.sourceRef.page)}
                            title={c.sourceRef?.page ? `Zu Seite ${c.sourceRef.page} springen` : undefined}
                          >
                            {sideScope === 'all' && c.sourceRef?.page ? <b>S. {c.sourceRef.page} · </b> : null}
                            {cleanCardText(c.front).slice(0, 72)}
                          </button>
                        </li>
                      ))}
                    </ul>
                    {shownCards.length > 12 && (
                      <button
                        type="button"
                        className="btn ghost sm"
                        onClick={() => setShowAllCards((v) => !v)}
                      >
                        {showAllCards ? 'Weniger anzeigen' : `Alle ${shownCards.length} anzeigen`}
                      </button>
                    )}
                  </>
                ) : (
                  <p className="muted small">Markiere Text auf beliebiger Seite oder ziehe einen Ausschnitt, um direkt verknüpfte Karten zu erstellen.</p>
                )}

                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => setQuickCard({ page, front: '', back: '', excerpt: `Seite ${page}` })}
                >
                  <IconPlus size={13} /> Karte für S. {page}
                </button>
              </div>

              {pageHighlights.length > 0 && (
                <div className="pdf-side-section">
                  <div className="row-gap between" style={{ flexWrap: 'wrap', gap: 6 }}>
                    <b className="small">
                      {sideScope === 'all' ? `Markierungen (${pageHighlights.length})` : `Markierungen (S. ${page})`}
                    </b>
                    <div className="row-gap" style={{ gap: 4, flexWrap: 'wrap' }}>
                      <button
                        type="button"
                        className="btn ghost sm"
                        title="Alle gezeigten Markierungen als Lernzettel in den Kurs-Notizen speichern"
                        onClick={() => {
                          const sorted = [...pageHighlights].sort((a, b) => a.page - b.page || a.createdAt - b.createdAt);
                          const baseTitle = file.name.replace(/\.pdf$/i, '');
                          const body = sorted
                            .map((h) => `### [[${file.name}#p${h.page}]] (Seite ${h.page})\n> ${h.text.replace(/\n+/g, '\n> ')}`)
                            .join('\n\n');
                          addCourseNote(deck.courseId, {
                            title: `Markierungen: ${baseTitle}`,
                            mode: 'markdown',
                            body,
                          });
                          notify(`${sorted.length} ${sorted.length === 1 ? 'Markierung' : 'Markierungen'} als Kurs-Notiz gespeichert`);
                        }}
                      >
                        <IconNote size={12} /> Als Kurs-Notiz speichern
                      </button>
                      <button
                        type="button"
                        className="btn outline sm"
                        title="Aus allen gezeigten Markierungen direkt Lernkarten erstellen"
                        onClick={() => {
                          const baseTitle = file.name.replace(/\.pdf$/i, '');
                          const cards = pageHighlights.map((h) => {
                            const clean = h.text.replace(/\s+/g, ' ').trim();
                            const lead = clean.split(/[.!?:;]\s/)[0]?.slice(0, 72) || clean.slice(0, 72);
                            const front = `Erkläre (${baseTitle}, S. ${h.page}): ${lead}${lead.length < clean.length ? ' …' : ''}`;
                            const sourceRef: CardSourceRef = {
                              fileId: file.id,
                              fileName: file.name,
                              page: h.page,
                              excerpt: clean.slice(0, 140),
                            };
                            return { front, back: h.text, sourceRef };
                          });
                          addCards(deck.id, cards);
                          notify(`${cards.length} ${cards.length === 1 ? 'Karte' : 'Karten'} aus Markierungen erstellt`);
                        }}
                      >
                        <IconCards size={12} /> Alle als Karten
                      </button>
                    </div>
                  </div>
                  <ul className="pdf-hl-list">
                    {pageHighlights.map((h) => (
                      <li key={h.id} className="pdf-hl-item">
                        <button type="button" className="pdf-card-jump" onClick={() => scrollToPage(h.page)}>
                          {sideScope === 'all' ? <b>S. {h.page} · </b> : null}
                          „{h.text.slice(0, 110)}{h.text.length > 110 ? '…' : ''}“
                        </button>
                        <button
                          type="button"
                          className="btn ghost sm"
                          style={{ padding: '2px 6px', fontSize: 11, flexShrink: 0 }}
                          title="Aus dieser Markierung eine Lernkarte mit Seitensprung erstellen"
                          onClick={() => {
                            scrollToPage(h.page);
                            setQuickCard({
                              page: h.page,
                              front: '',
                              back: h.text,
                              excerpt: h.text.slice(0, 140),
                            });
                          }}
                        >
                          + Karte
                        </button>
                        <button
                          type="button"
                          className="icon-btn sm"
                          aria-label="Markierung löschen"
                          onClick={() => removeDeckHighlight(deck.id, h.id)}
                        >
                          <IconClose size={12} />
                        </button>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {pipNote && (
                <div className="pdf-side-section pdf-pip-box">
                  <div className="row-gap between">
                    <b className="small">
                      <IconBulb size={13} /> Pip erklärt (S. {pipNote.page})
                    </b>
                    <button type="button" className="icon-btn sm" onClick={() => setPipNote(null)} aria-label="Schließen">
                      <IconClose size={12} />
                    </button>
                  </div>
                  {pipNote.busy ? (
                    <p className="muted small">Pip liest die Stelle …</p>
                  ) : pipNote.error ? (
                    <p className="form-error small">{pipNote.error}</p>
                  ) : (
                    <>
                      <div className="small">
                        <Markdown text={pipNote.text} />
                      </div>
                      <div className="row-gap pdf-pip-actions" style={{ flexWrap: 'wrap', marginTop: 8 }}>
                        <button
                          type="button"
                          className="btn outline sm"
                          disabled={!!pipNote.savedCard}
                          onClick={savePipNoteAsCard}
                        >
                          {pipNote.savedCard ? <IconCheck size={12} /> : <IconPlus size={12} />}{' '}
                          {pipNote.savedCard ? 'Als Karte gespeichert' : 'Als Karte speichern'}
                        </button>
                        <button
                          type="button"
                          className="btn ghost sm"
                          disabled={!!pipNote.savedNote}
                          onClick={savePipNoteToCourseNote}
                        >
                          {pipNote.savedNote ? <IconCheck size={12} /> : <IconNote size={12} />}{' '}
                          {pipNote.savedNote ? 'In Kurs-Notiz' : 'In Kurs-Notiz'}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              )}
            </aside>
          )}
        </div>
      )}

      {/* Quick Card Creation Modal */}
      {quickCard && (
        <Modal
          title={`Neue Karte zu Seite ${quickCard.page}`}
          onClose={() => setQuickCard(null)}
          footer={
            <>
              <button type="button" className="btn ghost" onClick={() => setQuickCard(null)}>
                Abbrechen
              </button>
              <button type="button" className="btn primary" onClick={saveQuickCard} disabled={!quickCard.front.trim() || !quickCard.back.trim()}>
                Karte speichern
              </button>
            </>
          }
        >
          {quickCard.imageUrl && <img src={quickCard.imageUrl} alt="Ausschnitt" className="pdf-modal-img" />}
          <label className="field-label" htmlFor="pdf-qc-front">
            Frage (Vorderseite)
          </label>
          <textarea
            id="pdf-qc-front"
            className="input"
            rows={2}
            placeholder="z. B. Was beschreibt dieser Abschnitt?"
            value={quickCard.front}
            onChange={(e) => setQuickCard({ ...quickCard, front: e.target.value })}
            autoFocus
          />
          <label className="field-label" htmlFor="pdf-qc-back">
            Antwort (Rückseite)
          </label>
          <textarea
            id="pdf-qc-back"
            className="input"
            rows={4}
            value={quickCard.back}
            onChange={(e) => setQuickCard({ ...quickCard, back: e.target.value })}
          />
          <p className="muted small">Quellen-Anker wird automatisch gespeichert: {file.name} · Seite {quickCard.page}</p>
        </Modal>
      )}

      {/* Image Occlusion from Snip */}
      {occlusionImg && (
        <OcclusionEditor
          deck={deck}
          initialImage={occlusionImg}
          sourceRef={sourceRefFor(occlusionImg.page, `Abbildung S. ${occlusionImg.page}`)}
          onClose={() => {
            setOcclusionImg(null);
            setSnipReady(null);
          }}
        />
      )}

      {/* RSVP Speed-Reader directly from current PDF page */}
      {rsvpSession && (
        <RsvpOverlay
          fileId={file.id}
          fileName={`${file.name} (ab S. ${rsvpSession.startPage})`}
          text={rsvpSession.text}
          pageHint={rsvpSession.startPage}
          courseId={deck.courseId}
          deck={deck}
          onClose={() => setRsvpSession(null)}
        />
      )}
    </div>
  );
}

/**
 * Compact modal/drawer opened directly from LearnTab or StudySession when clicking "📄 S. N · Im Skript zeigen".
 */
export function PdfSourceDrawer({
  deck,
  page,
  fileId,
  excerpt,
  onClose,
}: {
  deck: Deck;
  page: number;
  fileId?: string;
  excerpt?: string;
  onClose: () => void;
}) {
  const files = pdfFiles(deck.files);
  const file = files.find((f) => f.id === fileId) ?? files[0];
  const [curPage, setCurPage] = useState(page);
  const [total, setTotal] = useState(0);
  const [url, setUrl] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const pdfRef = useRef<OpenedPdf | null>(null);

  useEffect(() => {
    if (!file) {
      setErr('Keine PDF-Datei in diesem Deck gespeichert.');
      return;
    }
    let alive = true;
    void (async () => {
      try {
        const blob = await deckFileBlob(file.id);
        if (!blob) {
          if (alive) setErr('Die PDF-Datei liegt nicht lokal auf diesem Gerät.');
          return;
        }
        const opened = await openPdf(blob);
        if (!alive) {
          opened.close();
          return;
        }
        pdfRef.current = opened;
        setTotal(opened.pages);
        const clamped = Math.max(1, Math.min(opened.pages, page));
        setCurPage(clamped);
        const imgBlob = await opened.render(clamped, 1400);
        if (!alive) return;
        setUrl(URL.createObjectURL(imgBlob));
      } catch {
        if (alive) setErr('PDF-Seite konnte nicht geladen werden.');
      }
    })();
    return () => {
      alive = false;
      pdfRef.current?.close();
      pdfRef.current = null;
    };
  }, [file?.id, page]);

  const jump = async (next: number) => {
    const opened = pdfRef.current;
    if (!opened) return;
    const clamped = Math.max(1, Math.min(opened.pages, next));
    setCurPage(clamped);
    const imgBlob = await opened.render(clamped, 1400);
    setUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return URL.createObjectURL(imgBlob);
    });
  };

  return (
    <Modal wide title={file ? `${file.name} · Seite ${curPage}${total ? ` / ${total}` : ''}` : 'Quellen-Ansicht'} onClose={onClose}>
      {excerpt && (
        <div className="pdf-source-excerpt">
          <IconDoc size={14} /> <span>„{excerpt}“</span>
        </div>
      )}
      {err ? (
        <p className="muted">{err}</p>
      ) : (
        <>
          <div className="row-gap between" style={{ marginBottom: 10 }}>
            <button type="button" className="btn outline sm" disabled={curPage <= 1} onClick={() => void jump(curPage - 1)}>
              <IconChevron size={14} style={{ transform: 'rotate(180deg)' }} /> Vorherige
            </button>
            <span className="muted small">
              Seite {curPage} von {total || '…'}
            </span>
            <button type="button" className="btn outline sm" disabled={!total || curPage >= total} onClick={() => void jump(curPage + 1)}>
              Nächste <IconChevron size={14} />
            </button>
          </div>
          {url ? (
            <img src={url} alt={`Seite ${curPage}`} className="pdf-drawer-img" />
          ) : (
            <div className="pdf-stage-loading">
              <span className="spinner" />
            </div>
          )}
        </>
      )}
    </Modal>
  );
}
