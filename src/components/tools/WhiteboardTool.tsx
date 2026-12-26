import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import katex from 'katex';
import { mediaGet, mediaPutMany } from '../../lib/db';
import { addCards, useStore } from '../../lib/store';
import { uid } from '../../lib/util';
import { IconCheck, IconDownload, IconPlus, IconRefresh, IconTrash, IconUpload } from '../Icons';

const STORE_KEY_V1 = 'merkora.whiteboard.v1';
const STORE_KEY_V2 = 'merkora.whiteboard.v2';
const WHITEBOARD_HANDOFF_KEY = 'merkora.whiteboard.handoff';
const WHITEBOARD_HANDOFF_EVENT = 'merkora:whiteboard-handoff';
const BASE_W = 960;
const BASE_H = 520;
const GRID_SIZE = 20;
const MAX_UNDO = 40;
const COLORS = ['#0f9390', '#3b82f6', '#a855f7', '#f59e0b', '#ef4444', '#64748b'];

interface WhiteboardHandoffPayload {
  mediaId?: string;
  dataUrl?: string;
  title?: string;
  deckId?: string;
  fileName?: string;
  page?: number;
  createdAt?: number;
}

type DrawTool =
  | 'select'
  | 'hand'
  | 'pen'
  | 'rect'
  | 'circle'
  | 'arrow'
  | 'sticky'
  | 'text'
  | 'formula'
  | 'eraser';

type BoardItem =
  | { id: string; kind: 'pen'; points: [number, number][]; color: string; width: number }
  | { id: string; kind: 'rect'; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { id: string; kind: 'circle'; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { id: string; kind: 'arrow'; x1: number; y1: number; x2: number; y2: number; color: string; width: number }
  | { id: string; kind: 'sticky'; x: number; y: number; text: string; color: string }
  | { id: string; kind: 'text'; x: number; y: number; text: string; color: string }
  | { id: string; kind: 'formula'; x: number; y: number; text: string; color: string }
  | { id: string; kind: 'image'; x: number; y: number; w: number; h: number; src: string; alt?: string; background?: boolean };

interface BoardDoc {
  id: string;
  title: string;
  items: BoardItem[];
  updatedAt: number;
}

interface BoardStore {
  activeId: string;
  boards: BoardDoc[];
}

interface ViewState {
  x: number;
  y: number;
  zoom: number;
}

function uidItem(prefix = 'wb') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
}

function loadStore(): BoardStore {
  try {
    const rawV2 = localStorage.getItem(STORE_KEY_V2);
    if (rawV2) {
      const parsed = JSON.parse(rawV2) as Partial<BoardStore>;
      if (Array.isArray(parsed.boards) && parsed.boards.length > 0) {
        const activeId = parsed.boards.some((b) => b.id === parsed.activeId)
          ? parsed.activeId!
          : parsed.boards[0].id;
        return { activeId, boards: parsed.boards };
      }
    }
    const rawV1 = localStorage.getItem(STORE_KEY_V1);
    const v1Items = rawV1 ? (JSON.parse(rawV1) as BoardItem[]) : [];
    const initial: BoardDoc = {
      id: 'board_main',
      title: 'Board 1',
      items: Array.isArray(v1Items) ? v1Items : [],
      updatedAt: Date.now(),
    };
    return { activeId: initial.id, boards: [initial] };
  } catch {
    const fallback: BoardDoc = { id: 'board_main', title: 'Board 1', items: [], updatedAt: Date.now() };
    return { activeId: fallback.id, boards: [fallback] };
  }
}

function cloneItems(items: BoardItem[]): BoardItem[] {
  return items.map((it) => {
    if (it.kind === 'pen') return { ...it, points: it.points.map(([x, y]) => [x, y] as [number, number]) };
    return { ...it };
  });
}

function moveBoardItem(it: BoardItem, dx: number, dy: number): BoardItem {
  if (it.kind === 'pen') return { ...it, points: it.points.map(([px, py]) => [px + dx, py + dy] as [number, number]) };
  if (it.kind === 'sticky' || it.kind === 'text' || it.kind === 'formula' || it.kind === 'image') {
    return { ...it, x: it.x + dx, y: it.y + dy };
  }
  return { ...it, x1: it.x1 + dx, y1: it.y1 + dy, x2: it.x2 + dx, y2: it.y2 + dy };
}

function itemBounds(it: BoardItem): { x1: number; y1: number; x2: number; y2: number } {
  if (it.kind === 'pen') {
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (const [px, py] of it.points) {
      if (px < x1) x1 = px;
      if (py < y1) y1 = py;
      if (px > x2) x2 = px;
      if (py > y2) y2 = py;
    }
    return Number.isFinite(x1) ? { x1: x1 - 6, y1: y1 - 6, x2: x2 + 6, y2: y2 + 6 } : { x1: 0, y1: 0, x2: 0, y2: 0 };
  }
  if (it.kind === 'rect' || it.kind === 'circle' || it.kind === 'arrow') {
    return {
      x1: Math.min(it.x1, it.x2) - 8,
      y1: Math.min(it.y1, it.y2) - 8,
      x2: Math.max(it.x1, it.x2) + 8,
      y2: Math.max(it.y1, it.y2) + 8,
    };
  }
  if (it.kind === 'sticky') return { x1: it.x - 78, y1: it.y - 36, x2: it.x + 78, y2: it.y + 36 };
  if (it.kind === 'formula') return { x1: it.x - 10, y1: it.y - 26, x2: it.x + 240, y2: it.y + 28 };
  if (it.kind === 'image') return { x1: it.x, y1: it.y, x2: it.x + it.w, y2: it.y + it.h };
  return { x1: it.x - 8, y1: it.y - 18, x2: it.x + Math.max(80, it.text.length * 9), y2: it.y + 8 };
}

function hitTestItem(it: BoardItem, x: number, y: number): boolean {
  if (it.kind === 'pen') {
    return it.points.some(([px, py]) => Math.hypot(px - x, py - y) <= Math.max(10, it.width + 6));
  }
  const b = itemBounds(it);
  return x >= b.x1 && x <= b.x2 && y >= b.y1 && y <= b.y2;
}

function resizeImageFile(
  file: Blob,
  opts?: { maxSide?: number; fitBox?: { w: number; h: number } },
): Promise<{ src: string; w: number; h: number } | null> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = opts?.maxSide ?? 900;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height, 1));
        const cw = Math.max(1, Math.round(img.width * scale));
        const ch = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = cw;
        canvas.height = ch;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(null);
          return;
        }
        ctx.drawImage(img, 0, 0, cw, ch);
        let src = canvas.toDataURL('image/webp', 0.86);
        if (!src.startsWith('data:image/webp')) src = canvas.toDataURL('image/png');
        const dispScale = opts?.fitBox
          ? Math.min(opts.fitBox.w / Math.max(1, cw), opts.fitBox.h / Math.max(1, ch))
          : Math.min(1, 340 / Math.max(cw, ch));
        resolve({ src, w: Math.round(cw * dispScale), h: Math.round(ch * dispScale) });
      };
      img.onerror = () => resolve(null);
      img.src = String(reader.result || '');
    };
    reader.onerror = () => resolve(null);
    reader.readAsDataURL(file);
  });
}

/** Offline visual Whiteboard 2.0: multi-boards, pan/zoom, undo/redo, grid snap, KaTeX formulas, image paste/upload, SVG export & Save-as-Card. */
export function WhiteboardTool() {
  const decks = useStore((s) => s.data.decks);
  const [store, setStore] = useState<BoardStore>(loadStore);
  const [tool, setTool] = useState<DrawTool>('pen');
  const [color, setColor] = useState(COLORS[0]);
  const [strokeW, setStrokeW] = useState(3);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<BoardItem | null>(null);
  const [textDraft, setTextDraft] = useState('');
  const [formulaDraft, setFormulaDraft] = useState('\\frac{-b \\pm \\sqrt{b^2 - 4ac}}{2a}');
  const [snapToGrid, setSnapToGrid] = useState(false);
  const [view, setView] = useState<ViewState>({ x: 0, y: 0, zoom: 1 });
  const [spaceDown, setSpaceDown] = useState(false);
  const [undoStack, setUndoStack] = useState<BoardItem[][]>([]);
  const [redoStack, setRedoStack] = useState<BoardItem[][]>([]);
  const [renamingId, setRenamingId] = useState<string | null>(null);
  const [deckId, setDeckId] = useState(() => decks[0]?.id ?? '');
  const [cardTitle, setCardTitle] = useState('');
  const [savedMsg, setSavedMsg] = useState('');
  const [savingCard, setSavingCard] = useState(false);
  const [lockBackground, setLockBackground] = useState(true);

  const svgRef = useRef<SVGSVGElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const moveRef = useRef<{ id: string; lastX: number; lastY: number; snapshotPushed: boolean } | null>(null);
  const panRef = useRef<{ startClientX: number; startClientY: number; origX: number; origY: number } | null>(null);
  const erasingRef = useRef<boolean>(false);

  const activeBoard = useMemo(
    () => store.boards.find((b) => b.id === store.activeId) ?? store.boards[0],
    [store],
  );
  const items = activeBoard.items;

  useEffect(() => {
    try {
      const compact: BoardStore = {
        activeId: store.activeId,
        boards: store.boards.map((b) => ({ ...b, items: b.items.slice(-250) })),
      };
      localStorage.setItem(STORE_KEY_V2, JSON.stringify(compact));
    } catch {
      /* ignore quota errors */
    }
  }, [store]);

  const setActiveItems = useCallback(
    (updater: BoardItem[] | ((prev: BoardItem[]) => BoardItem[]), recordUndo = false) => {
      setStore((prev) => {
        const cur = prev.boards.find((b) => b.id === prev.activeId) ?? prev.boards[0];
        const nextItems = typeof updater === 'function' ? updater(cur.items) : updater;
        if (recordUndo) {
          setUndoStack((u) => [...u.slice(-(MAX_UNDO - 1)), cloneItems(cur.items)]);
          setRedoStack([]);
        }
        return {
          ...prev,
          boards: prev.boards.map((b) =>
            b.id === cur.id ? { ...b, items: nextItems, updatedAt: Date.now() } : b,
          ),
        };
      });
    },
    [],
  );

  const pushUndoSnapshot = useCallback((snapshot: BoardItem[]) => {
    setUndoStack((u) => [...u.slice(-(MAX_UNDO - 1)), cloneItems(snapshot)]);
    setRedoStack([]);
  }, []);

  const undo = useCallback(() => {
    setUndoStack((u) => {
      if (u.length === 0) return u;
      const last = u[u.length - 1];
      setStore((prev) => {
        const cur = prev.boards.find((b) => b.id === prev.activeId) ?? prev.boards[0];
        setRedoStack((r) => [...r.slice(-(MAX_UNDO - 1)), cloneItems(cur.items)]);
        return {
          ...prev,
          boards: prev.boards.map((b) =>
            b.id === cur.id ? { ...b, items: last, updatedAt: Date.now() } : b,
          ),
        };
      });
      setSelectedId(null);
      return u.slice(0, -1);
    });
  }, []);

  const redo = useCallback(() => {
    setRedoStack((r) => {
      if (r.length === 0) return r;
      const next = r[r.length - 1];
      setStore((prev) => {
        const cur = prev.boards.find((b) => b.id === prev.activeId) ?? prev.boards[0];
        setUndoStack((u) => [...u.slice(-(MAX_UNDO - 1)), cloneItems(cur.items)]);
        return {
          ...prev,
          boards: prev.boards.map((b) =>
            b.id === cur.id ? { ...b, items: next, updatedAt: Date.now() } : b,
          ),
        };
      });
      setSelectedId(null);
      return r.slice(0, -1);
    });
  }, []);

  const insertImageBlob = useCallback(
    async (blob: Blob) => {
      const res = await resizeImageFile(blob);
      if (!res) return;
      const centerX = view.x + BASE_W / view.zoom / 2 - res.w / 2;
      const centerY = view.y + BASE_H / view.zoom / 2 - res.h / 2;
      const newItem: BoardItem = {
        id: uidItem('img'),
        kind: 'image',
        x: Math.round(centerX),
        y: Math.round(centerY),
        w: res.w,
        h: res.h,
        src: res.src,
        alt: 'Eingefügtes Bild',
      };
      setActiveItems((list) => [...list, newItem], true);
      setSelectedId(newItem.id);
      setTool('select');
    },
    [setActiveItems, view],
  );

  // Accept incoming PDF page / snip snapshots from PdfStudio as an annotatable background board
  const applyPdfHandoff = useCallback(
    async (payload: WhiteboardHandoffPayload) => {
      let blob: Blob | null = null;
      if (payload.mediaId) {
        const rec = await mediaGet(payload.mediaId).catch(() => undefined);
        if (rec?.blob) blob = rec.blob;
      }
      if (!blob && payload.dataUrl) {
        blob = await fetch(payload.dataUrl)
          .then((r) => r.blob())
          .catch(() => null);
      }
      if (!blob) return;

      const res = await resizeImageFile(blob, {
        maxSide: 1200,
        fitBox: { w: BASE_W - 36, h: BASE_H - 28 },
      });
      if (!res) return;

      const bgItem: BoardItem = {
        id: uidItem('pdfbg'),
        kind: 'image',
        x: Math.round((BASE_W - res.w) / 2),
        y: Math.round((BASE_H - res.h) / 2),
        w: res.w,
        h: res.h,
        src: res.src,
        alt: payload.title || 'PDF-Ausschnitt',
        background: true,
      };
      const boardId = uidItem('board');
      const shortTitle =
        payload.page && payload.fileName
          ? `S. ${payload.page} · ${payload.fileName.replace(/\.pdf$/i, '').slice(0, 18)}`
          : (payload.title || 'PDF-Skizze').slice(0, 26);

      setStore((prev) => ({
        activeId: boardId,
        boards: [...prev.boards, { id: boardId, title: shortTitle, items: [bgItem], updatedAt: Date.now() }],
      }));
      setUndoStack([]);
      setRedoStack([]);
      setSelectedId(null);
      setView({ x: 0, y: 0, zoom: 1 });
      setTool('pen');
      setLockBackground(true);
      if (payload.deckId) setDeckId(payload.deckId);
      if (payload.title) setCardTitle(payload.title);
      setSavedMsg(`PDF-Vorlage „${shortTitle}“ geladen – jetzt frei annotieren & als Karte sichern!`);
      window.setTimeout(() => setSavedMsg(''), 4200);
    },
    [],
  );

  useEffect(() => {
    const consumeStored = () => {
      try {
        const raw = sessionStorage.getItem(WHITEBOARD_HANDOFF_KEY);
        if (!raw) return;
        sessionStorage.removeItem(WHITEBOARD_HANDOFF_KEY);
        const parsed = JSON.parse(raw) as WhiteboardHandoffPayload;
        if (parsed && (parsed.mediaId || parsed.dataUrl)) {
          void applyPdfHandoff(parsed);
        }
      } catch {
        /* ignore malformed handoff */
      }
    };
    consumeStored();

    const onHandoff = (ev: Event) => {
      const detail = (ev as CustomEvent<WhiteboardHandoffPayload>).detail;
      if (detail && (detail.mediaId || detail.dataUrl)) {
        try {
          sessionStorage.removeItem(WHITEBOARD_HANDOFF_KEY);
        } catch {
          /* ignore */
        }
        void applyPdfHandoff(detail);
      }
    };
    window.addEventListener(WHITEBOARD_HANDOFF_EVENT, onHandoff);
    return () => window.removeEventListener(WHITEBOARD_HANDOFF_EVENT, onHandoff);
  }, [applyPdfHandoff]);

  // Keyboard shortcuts: Undo/Redo, Delete, Space pan
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      const inInput = tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
      if (e.code === 'Space' && !inInput) {
        e.preventDefault();
        setSpaceDown(true);
        return;
      }
      if (inInput) return;
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo();
        else undo();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'y') {
        e.preventDefault();
        redo();
        return;
      }
      if ((e.key === 'Delete' || e.key === 'Backspace') && selectedId) {
        e.preventDefault();
        setActiveItems((list) => list.filter((x) => x.id !== selectedId), true);
        setSelectedId(null);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space') setSpaceDown(false);
    };
    const onPaste = (e: ClipboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const fileList = e.clipboardData?.files;
      if (!fileList || fileList.length === 0) return;
      const imgFile = Array.from(fileList).find((f) => f.type.startsWith('image/'));
      if (imgFile) {
        e.preventDefault();
        void insertImageBlob(imgFile);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('paste', onPaste);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('paste', onPaste);
    };
  }, [insertImageBlob, redo, selectedId, setActiveItems, undo]);

  // Wheel zoom (non-passive so scrolling inside canvas zooms instead of scrolling page)
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const svg = svgRef.current;
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      setView((v) => {
        const nextZoom = Math.min(3, Math.max(0.25, Number((v.zoom * factor).toFixed(3))));
        const relX = r.width > 0 ? (e.clientX - r.left) / r.width : 0.5;
        const relY = r.height > 0 ? (e.clientY - r.top) / r.height : 0.5;
        const worldX = v.x + relX * (BASE_W / v.zoom);
        const worldY = v.y + relY * (BASE_H / v.zoom);
        return {
          zoom: nextZoom,
          x: worldX - relX * (BASE_W / nextZoom),
          y: worldY - relY * (BASE_H / nextZoom),
        };
      });
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, []);

  const toSvg = (clientX: number, clientY: number, snap = false): [number, number] => {
    const svg = svgRef.current;
    if (!svg) return [0, 0];
    const r = svg.getBoundingClientRect();
    const vbW = BASE_W / view.zoom;
    const vbH = BASE_H / view.zoom;
    const rawX = view.x + ((clientX - r.left) / Math.max(1, r.width)) * vbW;
    const rawY = view.y + ((clientY - r.top) / Math.max(1, r.height)) * vbH;
    if (!snap) return [Math.round(rawX * 10) / 10, Math.round(rawY * 10) / 10];
    return [Math.round(rawX / GRID_SIZE) * GRID_SIZE, Math.round(rawY / GRID_SIZE) * GRID_SIZE];
  };

  const eraseAt = (x: number, y: number, pushSnapshot = false) => {
    const hit = [...items]
      .reverse()
      .find((it) => !(it.kind === 'image' && it.background && lockBackground) && hitTestItem(it, x, y));
    if (!hit) return;
    if (pushSnapshot) pushUndoSnapshot(items);
    setActiveItems((list) => list.filter((it) => it.id !== hit.id), false);
    if (selectedId === hit.id) setSelectedId(null);
  };

  const onDown = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (tool === 'hand' || spaceDown || e.button === 1) {
      e.preventDefault();
      panRef.current = { startClientX: e.clientX, startClientY: e.clientY, origX: view.x, origY: view.y };
      return;
    }

    const [x, y] = toSvg(e.clientX, e.clientY, snapToGrid && tool !== 'pen');
    if (tool === 'select') {
      setSelectedId(null);
      return;
    }
    if (tool === 'eraser') {
      erasingRef.current = true;
      pushUndoSnapshot(items);
      const [rx, ry] = toSvg(e.clientX, e.clientY, false);
      eraseAt(rx, ry, false);
      return;
    }
    if (tool === 'sticky') {
      const label = textDraft.trim() || 'Notiz';
      const item: BoardItem = { id: uidItem(), kind: 'sticky', x, y, text: label, color };
      setActiveItems((list) => [...list, item], true);
      setSelectedId(item.id);
      return;
    }
    if (tool === 'text') {
      const label = textDraft.trim() || 'Begriff';
      const item: BoardItem = { id: uidItem(), kind: 'text', x, y, text: label, color };
      setActiveItems((list) => [...list, item], true);
      setSelectedId(item.id);
      return;
    }
    if (tool === 'formula') {
      const tex = formulaDraft.trim() || 'E = mc^2';
      const item: BoardItem = { id: uidItem('tex'), kind: 'formula', x, y, text: tex, color };
      setActiveItems((list) => [...list, item], true);
      setSelectedId(item.id);
      return;
    }
    if (tool === 'pen') {
      const [px, py] = toSvg(e.clientX, e.clientY, false);
      setDraft({ id: uidItem(), kind: 'pen', points: [[px, py]], color, width: strokeW });
      return;
    }
    setDraft({ id: uidItem(), kind: tool, x1: x, y1: y, x2: x, y2: y, color, width: strokeW });
  };

  const onMove = (e: ReactPointerEvent<SVGSVGElement>) => {
    if (panRef.current) {
      const svg = svgRef.current;
      if (!svg) return;
      const r = svg.getBoundingClientRect();
      const scaleX = BASE_W / view.zoom / Math.max(1, r.width);
      const scaleY = BASE_H / view.zoom / Math.max(1, r.height);
      const dx = (e.clientX - panRef.current.startClientX) * scaleX;
      const dy = (e.clientY - panRef.current.startClientY) * scaleY;
      setView((v) => ({ ...v, x: panRef.current!.origX - dx, y: panRef.current!.origY - dy }));
      return;
    }

    if (tool === 'eraser' && erasingRef.current) {
      const [rx, ry] = toSvg(e.clientX, e.clientY, false);
      eraseAt(rx, ry, false);
      return;
    }

    const [x, y] = toSvg(e.clientX, e.clientY, snapToGrid && tool !== 'pen');
    if (moveRef.current) {
      const { id, lastX, lastY, snapshotPushed } = moveRef.current;
      const dx = x - lastX;
      const dy = y - lastY;
      if (dx === 0 && dy === 0) return;
      if (!snapshotPushed) {
        pushUndoSnapshot(items);
        moveRef.current = { id, lastX: x, lastY: y, snapshotPushed: true };
      } else {
        moveRef.current = { id, lastX: x, lastY: y, snapshotPushed: true };
      }
      setActiveItems((list) => list.map((it) => (it.id === id ? moveBoardItem(it, dx, dy) : it)), false);
      return;
    }
    if (!draft) return;
    if (draft.kind === 'pen') {
      const [px, py] = toSvg(e.clientX, e.clientY, false);
      setDraft({ ...draft, points: [...draft.points, [px, py]] });
    } else if (draft.kind === 'rect' || draft.kind === 'circle' || draft.kind === 'arrow') {
      setDraft({ ...draft, x2: x, y2: y });
    }
  };

  const onUp = () => {
    panRef.current = null;
    moveRef.current = null;
    erasingRef.current = false;
    if (draft) {
      setActiveItems((list) => [...list, draft], true);
      setDraft(null);
    }
  };

  const onUploadImage = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    await insertImageBlob(file);
  };

  const renderSvgXml = (): string | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const clone = svg.cloneNode(true) as SVGSVGElement;
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    // Compute content bounding box or default 0 0 960 520 so pan/zoom doesn't crop export
    if (items.length > 0) {
      let x1 = 0, y1 = 0, x2 = BASE_W, y2 = BASE_H;
      for (const it of items) {
        const b = itemBounds(it);
        x1 = Math.min(x1, b.x1 - 24);
        y1 = Math.min(y1, b.y1 - 24);
        x2 = Math.max(x2, b.x2 + 24);
        y2 = Math.max(y2, b.y2 + 24);
      }
      clone.setAttribute('viewBox', `${Math.round(x1)} ${Math.round(y1)} ${Math.round(x2 - x1)} ${Math.round(y2 - y1)}`);
    } else {
      clone.setAttribute('viewBox', `0 0 ${BASE_W} ${BASE_H}`);
    }
    const isDark =
      typeof document !== 'undefined' &&
      document.documentElement.getAttribute('data-theme') === 'dark';
    clone.setAttribute(
      'style',
      isDark ? 'background:#0f172a;color:#e2f4f3;' : 'background:#ffffff;color:#0f172a;',
    );
    return new XMLSerializer().serializeToString(clone);
  };

  const exportSvg = () => {
    const xml = renderSvgXml();
    if (!xml) return;
    const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
    const a = document.createElement('a');
    a.href = url;
    a.download = `merkora-${activeBoard.title.toLowerCase().replace(/[^a-z0-9]+/gi, '-') || 'whiteboard'}-${Date.now()}.svg`;
    a.click();
  };

  const saveAsCard = async () => {
    const targetDeck = deckId || decks[0]?.id;
    const xml = renderSvgXml();
    if (!targetDeck || !xml || items.length === 0 || savingCard) return;
    setSavingCard(true);
    try {
      const front = cardTitle.trim() || activeBoard.title || 'Whiteboard-Skizze';
      const slug = front.toLowerCase().replace(/[^a-z0-9]+/gi, '-').replace(/^-|-$/g, '') || 'whiteboard';
      const mediaId = `wb_${uid()}`;
      const svgBlob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      await mediaPutMany([
        {
          id: mediaId,
          rec: {
            blob: svgBlob,
            name: `${slug}.svg`,
            type: 'image/svg+xml',
          },
        },
      ]);
      const safeAlt = front.replace(/[&<>"']/g, (ch) =>
        ch === '&' ? '&amp;' : ch === '<' ? '&lt;' : ch === '>' ? '&gt;' : ch === '"' ? '&quot;' : '&#39;',
      );
      addCards(targetDeck, [
        {
          front,
          back: `<div class="card-img"><img data-media="${mediaId}" alt="${safeAlt}"></div>`,
          html: true,
        },
      ]);
      const dName = decks.find((d) => d.id === targetDeck)?.name ?? 'Deck';
      setSavedMsg(`Als Karte in „${dName}“ gespeichert!`);
      setTimeout(() => setSavedMsg(''), 2600);
    } finally {
      setSavingCard(false);
    }
  };

  const switchBoard = (id: string) => {
    setStore((prev) => ({ ...prev, activeId: id }));
    setSelectedId(null);
    setUndoStack([]);
    setRedoStack([]);
    setView({ x: 0, y: 0, zoom: 1 });
  };

  const addBoard = () => {
    const id = uidItem('board');
    const title = `Board ${store.boards.length + 1}`;
    setStore((prev) => ({
      activeId: id,
      boards: [...prev.boards, { id, title, items: [], updatedAt: Date.now() }],
    }));
    setSelectedId(null);
    setUndoStack([]);
    setRedoStack([]);
    setView({ x: 0, y: 0, zoom: 1 });
  };

  const deleteBoard = (id: string) => {
    if (store.boards.length <= 1) return;
    setStore((prev) => {
      const rest = prev.boards.filter((b) => b.id !== id);
      const nextActive = prev.activeId === id ? rest[0].id : prev.activeId;
      return { activeId: nextActive, boards: rest };
    });
    setSelectedId(null);
    setUndoStack([]);
    setRedoStack([]);
  };

  const renameBoard = (id: string, title: string) => {
    setStore((prev) => ({
      ...prev,
      boards: prev.boards.map((b) => (b.id === id ? { ...b, title } : b)),
    }));
  };

  const adjustZoom = (factor: number) => {
    setView((v) => {
      const nextZoom = Math.min(3, Math.max(0.25, Number((v.zoom * factor).toFixed(2))));
      const cx = v.x + BASE_W / v.zoom / 2;
      const cy = v.y + BASE_H / v.zoom / 2;
      return {
        zoom: nextZoom,
        x: cx - BASE_W / nextZoom / 2,
        y: cy - BASE_H / nextZoom / 2,
      };
    });
  };

  const allItems = draft ? [...items, draft] : items;
  const hasBackground = items.some((i) => i.kind === 'image' && i.background);
  const selectedItem = items.find((i) => i.id === selectedId);
  const vbW = BASE_W / view.zoom;
  const vbH = BASE_H / view.zoom;

  return (
    <section className="panel wb-tool">
      <div className="panel-head">
        <div>
          <h2>Whiteboard 2.0 &amp; Skizzenbrett</h2>
          <p className="muted small">
            Mehrere Boards, Pan &amp; Zoom, KaTeX-Formeln, Bilder (Strg+V / Upload) &amp; Raster-Snap – 100 % offline.
          </p>
        </div>
        <div className="wb-zoom-hud">
          <button type="button" className="btn ghost sm" onClick={() => adjustZoom(0.85)} aria-label="Herauszoomen">
            −
          </button>
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => setView({ x: 0, y: 0, zoom: 1 })}
            title="Ansicht zurücksetzen"
          >
            {Math.round(view.zoom * 100)} %
          </button>
          <button type="button" className="btn ghost sm" onClick={() => adjustZoom(1.18)} aria-label="Hineinzoomen">
            +
          </button>
          <button
            type="button"
            className={`chip${snapToGrid ? ' on' : ''}`}
            onClick={() => setSnapToGrid((s) => !s)}
            title="Objekte am 20px-Raster einrasten"
          >
            Raster {snapToGrid ? 'An' : 'Aus'}
          </button>
          {hasBackground && (
            <button
              type="button"
              className={`chip${lockBackground ? ' on' : ''}`}
              onClick={() => setLockBackground((v) => !v)}
              title="PDF-Hintergrund vor versehentlichem Verschieben oder Radieren schützen"
            >
              PDF-Ebene {lockBackground ? 'Fixiert' : 'Frei'}
            </button>
          )}
        </div>
      </div>

      {/* Multi-Board Tab Bar */}
      <div className="wb-boards-bar">
        <div className="wb-boards-list">
          {store.boards.map((b) => {
            const active = b.id === activeBoard.id;
            return (
              <div key={b.id} className={`wb-board-pill${active ? ' on' : ''}`}>
                {renamingId === b.id ? (
                  <input
                    className="input sm wb-rename-input"
                    value={b.title}
                    autoFocus
                    onChange={(e) => renameBoard(b.id, e.target.value)}
                    onBlur={() => setRenamingId(null)}
                    onKeyDown={(e) => e.key === 'Enter' && setRenamingId(null)}
                  />
                ) : (
                  <button
                    type="button"
                    className="wb-board-btn"
                    onClick={() => switchBoard(b.id)}
                    onDoubleClick={() => setRenamingId(b.id)}
                    title="Klicken zum Wechseln, Doppelklick zum Umbenennen"
                  >
                    {b.title || 'Unbenannt'}
                    <span className="wb-board-count">{b.items.length}</span>
                  </button>
                )}
                {store.boards.length > 1 && (
                  <button
                    type="button"
                    className="wb-board-del"
                    aria-label={`${b.title} schließen`}
                    onClick={() => deleteBoard(b.id)}
                  >
                    ×
                  </button>
                )}
              </div>
            );
          })}
          <button type="button" className="btn ghost sm" onClick={addBoard}>
            <IconPlus size={13} /> Board
          </button>
        </div>
      </div>

      <div className="wb-toolbar">
        <div className="seg compact wrap" role="tablist" aria-label="Zeichenwerkzeug">
          {(
            [
              ['select', 'Auswahl'],
              ['hand', 'Hand'],
              ['pen', 'Stift'],
              ['rect', 'Box'],
              ['circle', 'Kreis'],
              ['arrow', 'Pfeil'],
              ['sticky', 'Notiz'],
              ['text', 'Text'],
              ['formula', 'Formel'],
              ['eraser', 'Radierer'],
            ] as [DrawTool, string][]
          ).map(([id, label]) => (
            <button key={id} type="button" role="tab" aria-selected={tool === id} className={tool === id ? 'on' : ''} onClick={() => setTool(id)}>
              {label}
            </button>
          ))}
        </div>

        <div className="wb-colors" aria-label="Farbe">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              className={`wb-swatch${color === c ? ' on' : ''}`}
              style={{ background: c }}
              aria-label={`Farbe ${c}`}
              onClick={() => setColor(c)}
            />
          ))}
        </div>

        <div className="wb-widths" role="radiogroup" aria-label="Strichstärke">
          {(
            [
              [1.8, 6, 'Fein'],
              [3, 10, 'Mittel'],
              [5.2, 15, 'Stark'],
            ] as [number, number, string][]
          ).map(([val, px, label]) => {
            const on = Math.abs(strokeW - val) < 0.6;
            return (
              <button
                key={val}
                type="button"
                role="radio"
                aria-checked={on}
                className={`wb-width-btn${on ? ' on' : ''}`}
                title={`Strichstärke: ${label}`}
                aria-label={`Strichstärke ${label}`}
                onClick={() => setStrokeW(val)}
              >
                <span className="wb-width-dot" style={{ width: px, height: px, background: color }} />
              </button>
            );
          })}
        </div>

        {(tool === 'sticky' || tool === 'text') && (
          <input
            className="input sm"
            style={{ width: 170 }}
            value={textDraft}
            onChange={(e) => setTextDraft(e.target.value)}
            placeholder={tool === 'sticky' ? 'Notiz-Text vor Klick …' : 'Text vor Klick …'}
          />
        )}

        {tool === 'formula' && (
          <input
            className="input sm mono"
            style={{ width: 210 }}
            value={formulaDraft}
            onChange={(e) => setFormulaDraft(e.target.value)}
            placeholder="LaTeX-Formel vor Klick …"
          />
        )}

        <div className="row-gap" style={{ marginLeft: 'auto' }}>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={onUploadImage}
          />
          <button
            type="button"
            className="btn ghost sm"
            onClick={() => fileRef.current?.click()}
            title="Bild hochladen (oder Strg+V direkt einfügen)"
          >
            <IconUpload size={13} /> Bild
          </button>
          <button type="button" className="btn ghost sm" disabled={undoStack.length === 0} onClick={undo} title="Strg+Z">
            ↶ Undo
          </button>
          <button type="button" className="btn ghost sm" disabled={redoStack.length === 0} onClick={redo} title="Strg+Y">
            ↷ Redo
          </button>
          {selectedId && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                setActiveItems((l) => l.filter((x) => x.id !== selectedId), true);
                setSelectedId(null);
              }}
            >
              <IconTrash size={13} /> Löschen
            </button>
          )}
          <button
            type="button"
            className="btn ghost sm"
            disabled={items.length === 0}
            onClick={() => {
              setActiveItems([], true);
              setSelectedId(null);
            }}
          >
            <IconRefresh size={13} /> Leeren
          </button>
          <button type="button" className="btn outline sm" disabled={items.length === 0} onClick={exportSvg}>
            <IconDownload size={13} /> SVG
          </button>
        </div>
      </div>

      {selectedItem && (selectedItem.kind === 'sticky' || selectedItem.kind === 'text' || selectedItem.kind === 'formula') && (
        <div className="row-gap">
          <small className="muted">{selectedItem.kind === 'formula' ? 'Ausgewählte LaTeX-Formel:' : 'Ausgewählter Text:'}</small>
          <input
            className={`input sm${selectedItem.kind === 'formula' ? ' mono' : ''}`}
            style={{ maxWidth: 360 }}
            value={selectedItem.text}
            onChange={(e) =>
              setActiveItems(
                (list) =>
                  list.map((x) =>
                    x.id === selectedItem.id && (x.kind === 'sticky' || x.kind === 'text' || x.kind === 'formula')
                      ? { ...x, text: e.target.value }
                      : x,
                  ),
                false,
              )
            }
          />
        </div>
      )}

      <div
        ref={wrapRef}
        className={`wb-canvas-wrap tool-${spaceDown ? 'hand' : tool}`}
      >
        <svg
          ref={svgRef}
          className="wb-svg"
          viewBox={`${view.x} ${view.y} ${vbW} ${vbH}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerLeave={onUp}
        >
          <defs>
            <pattern id="wb-dots" width={GRID_SIZE} height={GRID_SIZE} patternUnits="userSpaceOnUse">
              <circle cx="2" cy="2" r="1.15" fill="currentColor" opacity="0.16" />
            </pattern>
            <marker id="wb-arrowhead" markerWidth="9" markerHeight="7" refX="7" refY="3.5" orient="auto">
              <polygon points="0 0, 9 3.5, 0 7" fill="context-stroke" />
            </marker>
          </defs>
          <rect
            x={view.x - 400}
            y={view.y - 400}
            width={vbW + 800}
            height={vbH + 800}
            fill="url(#wb-dots)"
          />

          {allItems.length === 0 && (
            <text x={480} y={260} textAnchor="middle" fontSize={14} fill="currentColor" opacity={0.35} pointerEvents="none">
              Freie Zeichenfläche – Stift, Formen, Formeln oder Bild einfügen (Strg+V) · Mausrad zum Zoomen
            </text>
          )}

          {allItems.map((it) => {
            const isSel = it.id === selectedId;
            const grabProps =
              tool === 'select' && !spaceDown
                ? {
                    style: { cursor: 'move' },
                    onPointerDown: (e: ReactPointerEvent) => {
                      e.stopPropagation();
                      const [x, y] = toSvg(e.clientX, e.clientY, snapToGrid);
                      setSelectedId(it.id);
                      moveRef.current = { id: it.id, lastX: x, lastY: y, snapshotPushed: false };
                    },
                  }
                : {};

            if (it.kind === 'pen') {
              const d = it.points.map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px} ${py}`).join(' ');
              return (
                <path
                  key={it.id}
                  d={d}
                  fill="none"
                  stroke={it.color}
                  strokeWidth={it.width}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  opacity={isSel ? 0.8 : 1}
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'rect') {
              const rx = Math.min(it.x1, it.x2);
              const ry = Math.min(it.y1, it.y2);
              const rw = Math.abs(it.x2 - it.x1);
              const rh = Math.abs(it.y2 - it.y1);
              return (
                <rect
                  key={it.id}
                  x={rx}
                  y={ry}
                  width={rw}
                  height={rh}
                  rx={8}
                  fill={it.color}
                  fillOpacity={0.12}
                  stroke={it.color}
                  strokeWidth={isSel ? it.width + 1.5 : it.width}
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'circle') {
              const cx = (it.x1 + it.x2) / 2;
              const cy = (it.y1 + it.y2) / 2;
              const rx = Math.abs(it.x2 - it.x1) / 2;
              const ry = Math.abs(it.y2 - it.y1) / 2;
              return (
                <ellipse
                  key={it.id}
                  cx={cx}
                  cy={cy}
                  rx={rx}
                  ry={ry}
                  fill={it.color}
                  fillOpacity={0.12}
                  stroke={it.color}
                  strokeWidth={isSel ? it.width + 1.5 : it.width}
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'arrow') {
              return (
                <line
                  key={it.id}
                  x1={it.x1}
                  y1={it.y1}
                  x2={it.x2}
                  y2={it.y2}
                  stroke={it.color}
                  strokeWidth={isSel ? it.width + 1.5 : it.width}
                  strokeLinecap="round"
                  markerEnd="url(#wb-arrowhead)"
                  {...grabProps}
                />
              );
            }
            if (it.kind === 'sticky') {
              return (
                <g key={it.id} {...grabProps}>
                  <rect
                    x={it.x - 76}
                    y={it.y - 34}
                    width={152}
                    height={68}
                    rx={10}
                    fill={it.color}
                    fillOpacity={0.22}
                    stroke={it.color}
                    strokeWidth={isSel ? 2.4 : 1.4}
                  />
                  <text x={it.x} y={it.y + 4} textAnchor="middle" fontSize={13} fontWeight={600} fill="currentColor">
                    {it.text.slice(0, 24)}
                  </text>
                </g>
              );
            }
            if (it.kind === 'formula') {
              const html = katex.renderToString(it.text || 'E = mc^2', {
                throwOnError: false,
                displayMode: false,
              });
              return (
                <g key={it.id} {...grabProps}>
                  <rect
                    x={it.x - 8}
                    y={it.y - 22}
                    width={240}
                    height={48}
                    rx={8}
                    fill={it.color}
                    fillOpacity={0.08}
                    stroke={isSel ? it.color : 'transparent'}
                    strokeDasharray={isSel ? '4 2' : undefined}
                    strokeWidth={1.5}
                  />
                  <foreignObject x={it.x} y={it.y - 18} width={226} height={44} style={{ pointerEvents: 'none' }}>
                    <div
                      className="wb-formula-box"
                      style={{ color: it.color }}
                      dangerouslySetInnerHTML={{ __html: html }}
                    />
                  </foreignObject>
                </g>
              );
            }
            if (it.kind === 'image') {
              const lockedBg = Boolean(it.background && lockBackground);
              const imgGrab = lockedBg ? { style: { pointerEvents: 'none' as const } } : grabProps;
              return (
                <g key={it.id} {...imgGrab}>
                  <image href={it.src} x={it.x} y={it.y} width={it.w} height={it.h} preserveAspectRatio="xMidYMid meet" />
                  {it.background && (
                    <rect
                      x={it.x}
                      y={it.y}
                      width={it.w}
                      height={it.h}
                      fill="none"
                      stroke="var(--border)"
                      strokeWidth={1.2}
                      pointerEvents="none"
                    />
                  )}
                  {isSel && !lockedBg && (
                    <rect
                      x={it.x - 2}
                      y={it.y - 2}
                      width={it.w + 4}
                      height={it.h + 4}
                      fill="none"
                      stroke="var(--primary)"
                      strokeWidth={2}
                      strokeDasharray="5 3"
                    />
                  )}
                </g>
              );
            }
            return (
              <text key={it.id} x={it.x} y={it.y} fontSize={15} fontWeight={600} fill={it.color} {...grabProps}>
                {it.text}
              </text>
            );
          })}
        </svg>
      </div>

      {decks.length > 0 && (
        <div className="wb-foot">
          <input
            className="input sm"
            style={{ width: 200 }}
            value={cardTitle}
            onChange={(e) => setCardTitle(e.target.value)}
            placeholder="Karten-Titel (z. B. ER-Diagramm)"
          />
          <select className="input sm" value={deckId || decks[0]?.id || ''} onChange={(e) => setDeckId(e.target.value)} aria-label="Ziel-Deck">
            {decks.map((d) => (
              <option key={d.id} value={d.id}>{d.name}</option>
            ))}
          </select>
          <button type="button" className="btn outline sm" disabled={items.length === 0 || savingCard} onClick={() => void saveAsCard()}>
            <IconCheck size={13} /> {savingCard ? 'Speichert …' : 'Als Karte speichern'}
          </button>
          {savedMsg && <small className="form-ok">{savedMsg}</small>}
        </div>
      )}
    </section>
  );
}
