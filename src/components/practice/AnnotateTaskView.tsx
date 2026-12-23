import { Fragment, useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import {
  buildUserMarkId,
  evaluateAnnotateRewrite,
  evaluateAnnotateSelection,
  parseAnnotateMarkup,
  resolveTagColor,
  type AnnotateMarkEval,
  type AnnotateRewriteEval,
  type AnnotateSpan,
  type AnnotateSpanResult,
  type AnnotateTaskData,
  type AnnotateToken,
  type UserMark,
} from '../../lib/annotateTask';
import { playUi } from '../../lib/uiSound';
import { IconCheck, IconClose, IconEdit, IconEye, IconRefresh, IconTag } from '../Icons';
import { SaveCardButton } from '../SaveCardButton';

export type AnnotateTaskViewProps = {
  task: AnnotateTaskData;
  onSolved?: (clean: boolean) => void;
  onWrong?: () => void;
  solved?: boolean;
  deckHint?: string;
};

type ShuffledOption = { origIndex: number; text: string };

/** Deterministic shuffle keyed by seed so rewrite variants never jump on re-render and bestAlt isn't always first. */
function shuffleWithSeed(items: string[], seedStr: string): ShuffledOption[] {
  const arr: ShuffledOption[] = items.map((text, origIndex) => ({ origIndex, text }));
  if (arr.length <= 1) return arr;
  let h = 2166136261;
  for (let i = 0; i < seedStr.length; i++) {
    h ^= seedStr.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const nextRand = () => {
    h ^= h << 13;
    h ^= h >>> 17;
    h ^= h << 5;
    return ((h >>> 0) % 10000) / 10000;
  };
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const ANNOTATE_STYLES = `
.ann-card {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 20px;
}
.ann-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.ann-prompt {
  margin: 0;
  font-size: 15.5px;
  font-weight: 650;
  color: var(--ink);
  line-height: 1.45;
}
.ann-source-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: var(--muted);
  background: var(--surface-2);
  border: 1px solid var(--line);
  border-radius: var(--r-full);
  padding: 3px 10px;
}
.ann-palette {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--r-md);
  background: var(--surface-2);
  border: 1px solid var(--line);
}
.ann-tag-btn {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 6px 11px;
  border-radius: var(--r-full);
  border: 1.5px solid color-mix(in srgb, var(--ann-c) 35%, var(--line));
  background: color-mix(in srgb, var(--ann-c) 11%, var(--surface));
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
  transition: transform 0.12s ease, box-shadow 0.14s ease, border-color 0.14s ease, background 0.14s ease;
}
.ann-tag-btn:hover {
  border-color: var(--ann-c);
  background: color-mix(in srgb, var(--ann-c) 18%, var(--surface));
}
.ann-tag-btn.active {
  border-color: var(--ann-c);
  background: color-mix(in srgb, var(--ann-c) 24%, var(--surface));
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ann-c) 26%, transparent);
  transform: translateY(-1px);
}
.ann-tag-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--ann-c);
  flex-shrink: 0;
}
.ann-kbd {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 5px;
  font-size: 11px;
  font-weight: 700;
  background: color-mix(in srgb, var(--ink) 8%, var(--surface));
  color: var(--muted);
}
.ann-toolbar-meta {
  margin-left: auto;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: var(--muted);
}
.ann-canvas {
  position: relative;
  padding: 18px 20px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface);
  font-size: 15.5px;
  line-height: 1.95;
  color: var(--ink);
  user-select: none;
  -webkit-user-select: none;
  touch-action: manipulation;
}
.ann-canvas.xray {
  background: color-mix(in srgb, var(--surface-2) 55%, var(--surface));
}
.ann-token {
  border-radius: 5px;
  padding: 2px 1px;
  transition: background 0.12s ease, box-shadow 0.12s ease;
}
.ann-token.word {
  cursor: pointer;
}
.ann-token.word:hover {
  background: color-mix(in srgb, var(--primary) 12%, transparent);
}
.ann-token.marked {
  background: color-mix(in srgb, var(--ann-c) 25%, transparent);
  border-bottom: 2px solid var(--ann-c);
  padding: 2px 2px;
}
.ann-token.marked.mark-start {
  border-top-left-radius: 6px;
  border-bottom-left-radius: 6px;
  padding-left: 4px;
}
.ann-token.marked.mark-end {
  border-top-right-radius: 6px;
  border-bottom-right-radius: 6px;
  padding-right: 4px;
}
.ann-token.drag-preview {
  background: color-mix(in srgb, var(--ann-c) 32%, transparent);
  box-shadow: inset 0 -2px 0 var(--ann-c);
}
.ann-xray-span {
  position: relative;
  display: inline;
  padding: 2px 5px;
  margin: 0 1px;
  border-radius: 6px;
  cursor: pointer;
  transition: filter 0.12s ease, box-shadow 0.12s ease;
}
.ann-xray-span:hover,
.ann-xray-span.focused {
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--ink) 22%, transparent);
}
.ann-xray-hit {
  background: color-mix(in srgb, var(--ok) 22%, var(--surface));
  border-bottom: 2px solid var(--ok);
}
.ann-xray-missed,
.ann-xray-wrongtag {
  background: color-mix(in srgb, #f59e0b 24%, var(--surface));
  border-bottom: 2px dashed #d97706;
}
.ann-xray-fp {
  background: color-mix(in srgb, var(--danger) 18%, var(--surface));
  border-bottom: 2px wavy var(--danger);
  text-decoration: line-through;
  text-decoration-color: color-mix(in srgb, var(--danger) 70%, transparent);
}
.ann-xray-pill {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: 4px;
  padding: 0 6px;
  border-radius: var(--r-full);
  font-size: 10.5px;
  font-weight: 700;
  vertical-align: middle;
  line-height: 1.55;
  text-decoration: none;
}
.ann-xray-pill.hit {
  background: var(--ok);
  color: #fff;
}
.ann-xray-pill.missed,
.ann-xray-pill.wrongtag {
  background: #d97706;
  color: #fff;
}
.ann-xray-pill.fp {
  background: var(--danger);
  color: #fff;
}
.ann-rw-wrap {
  position: relative;
  display: inline-block;
  vertical-align: baseline;
}
.ann-rw-pill {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 1px 8px;
  margin: 0 2px;
  border-radius: 7px;
  border: 1.5px dashed color-mix(in srgb, #d97706 70%, var(--line));
  background: color-mix(in srgb, #f59e0b 14%, var(--surface));
  color: var(--ink);
  font: inherit;
  line-height: 1.55;
  cursor: pointer;
  transition: background 0.14s ease, border-color 0.14s ease, box-shadow 0.14s ease;
}
.ann-rw-pill:hover {
  border-style: solid;
  border-color: var(--primary);
  background: color-mix(in srgb, var(--primary) 13%, var(--surface));
}
.ann-rw-pill.chosen {
  border-style: solid;
  border-color: var(--primary);
  background: color-mix(in srgb, var(--primary) 16%, var(--surface));
  font-weight: 600;
}
.ann-rw-pill.open {
  box-shadow: 0 0 0 2.5px color-mix(in srgb, var(--primary) 28%, transparent);
}
.ann-rw-menu {
  position: absolute;
  left: 0;
  top: calc(100% + 6px);
  z-index: 30;
  min-width: 220px;
  max-width: 340px;
  padding: 6px;
  border-radius: var(--r-md);
  background: var(--surface);
  border: 1px solid var(--line-strong, var(--line));
  box-shadow: var(--shadow-lg);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.ann-rw-menu-title {
  font-size: 11px;
  font-weight: 700;
  color: var(--muted);
  padding: 3px 8px 4px;
  border-bottom: 1px solid var(--line);
}
.ann-rw-opt {
  text-align: left;
  padding: 7px 9px;
  border-radius: var(--r-sm);
  border: 1px solid transparent;
  background: transparent;
  color: var(--ink);
  font-size: 13.5px;
  line-height: 1.38;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
.ann-rw-opt:hover {
  background: var(--surface-2);
}
.ann-rw-opt.selected {
  background: color-mix(in srgb, var(--primary) 14%, var(--surface));
  border-color: color-mix(in srgb, var(--primary) 45%, var(--line));
  font-weight: 600;
}
.ann-rw-opt.orig {
  border-top: 1px solid var(--line);
  margin-top: 2px;
  padding-top: 8px;
  color: var(--muted);
  font-size: 12.5px;
}
.ann-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
}
.ann-actions-left,
.ann-actions-right {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.ann-summary {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border-radius: var(--r-md);
  border: 1px solid var(--line);
  background: var(--surface-2);
}
.ann-summary.passed {
  border-color: color-mix(in srgb, var(--ok) 45%, var(--line));
  background: color-mix(in srgb, var(--ok) 9%, var(--surface));
}
.ann-summary.failed {
  border-color: color-mix(in srgb, #d97706 45%, var(--line));
  background: color-mix(in srgb, #f59e0b 8%, var(--surface));
}
.ann-kpi-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}
.ann-kpi {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 10px;
  border-radius: var(--r-full);
  font-size: 12px;
  font-weight: 650;
  background: var(--surface);
  border: 1px solid var(--line);
  color: var(--ink);
}
.ann-kpi.ok { color: var(--ok-ink, var(--ok)); border-color: color-mix(in srgb, var(--ok) 40%, var(--line)); }
.ann-kpi.warn { color: var(--warn-ink, #b45309); border-color: color-mix(in srgb, #f59e0b 45%, var(--line)); }
.ann-kpi.bad { color: var(--bad-ink, var(--danger)); border-color: color-mix(in srgb, var(--danger) 40%, var(--line)); }
.ann-inspector {
  padding: 11px 13px;
  border-radius: var(--r-sm);
  border: 1px solid var(--line-strong, var(--line));
  background: var(--surface);
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}
.ann-breakdown {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.ann-break-item {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 9px 12px;
  border-radius: var(--r-sm);
  background: var(--surface);
  border: 1px solid var(--line);
}
.ann-break-item.active {
  border-color: var(--primary);
  box-shadow: 0 0 0 1.5px color-mix(in srgb, var(--primary) 25%, transparent);
}
.ann-break-main {
  display: flex;
  flex-direction: column;
  gap: 3px;
  min-width: 0;
  flex: 1;
}
.ann-break-quote {
  font-weight: 650;
  color: var(--ink);
  font-size: 13.5px;
}
.ann-break-note {
  font-size: 12.5px;
  color: var(--muted);
  line-height: 1.45;
}
.ann-explain {
  padding: 10px 12px;
  border-radius: var(--r-sm);
  background: var(--surface);
  border-left: 3px solid var(--primary);
  font-size: 13px;
  color: var(--text);
  line-height: 1.5;
}
`;

function excerptForTokens(tokens: AnnotateToken[], start: number, end: number): string {
  const lo = Math.max(0, Math.min(start, end));
  const hi = Math.min(tokens.length - 1, Math.max(start, end));
  return tokens
    .slice(lo, hi + 1)
    .map((t) => t.text)
    .join('')
    .trim();
}

export function AnnotateTaskView({
  task,
  onSolved,
  onWrong,
  solved,
  deckHint,
}: AnnotateTaskViewProps) {
  const parsed = useMemo(
    () => parseAnnotateMarkup(task.markup, task.tags, task.mode),
    [task.markup, task.tags, task.mode],
  );

  const taskKey = `${task.mode}|${task.prompt}|${task.markup}`;

  const tagById = useMemo(() => {
    const map = new Map<string, { label: string; color: string }>();
    parsed.tags.forEach((t, idx) => {
      map.set(t.id, { label: t.label, color: resolveTagColor(t, idx) });
    });
    return map;
  }, [parsed.tags]);

  const [activeTagId, setActiveTagId] = useState<string>(() => parsed.tags[0]?.id ?? '');
  const [userMarks, setUserMarks] = useState<UserMark[]>([]);
  const [dragRange, setDragRange] = useState<{ start: number; end: number } | null>(null);
  const dragRef = useRef<{ start: number; end: number } | null>(null);

  const [chosenAlts, setChosenAlts] = useState<Record<string, number>>({});
  const [openRewriteId, setOpenRewriteId] = useState<string | null>(null);

  const [markEval, setMarkEval] = useState<AnnotateMarkEval | null>(null);
  const [rewriteEval, setRewriteEval] = useState<AnnotateRewriteEval | null>(null);
  const [focusedSpanId, setFocusedSpanId] = useState<string | null>(null);

  const canvasRef = useRef<HTMLDivElement | null>(null);

  // Reset local interaction state whenever the task changes
  useEffect(() => {
    setActiveTagId(parsed.tags[0]?.id ?? '');
    setUserMarks([]);
    setDragRange(null);
    dragRef.current = null;
    setChosenAlts({});
    setOpenRewriteId(null);
    setMarkEval(null);
    setRewriteEval(null);
    setFocusedSpanId(null);
  }, [taskKey, parsed.tags]);

  const checked = markEval !== null || rewriteEval !== null;

  // Keyboard shortcuts 1..9 for marker palette in mark mode
  useEffect(() => {
    if (parsed.mode !== 'mark' || checked) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable)
      ) {
        return;
      }
      const num = Number(e.key);
      if (Number.isInteger(num) && num >= 1 && num <= Math.min(9, parsed.tags.length)) {
        const tag = parsed.tags[num - 1];
        if (tag) {
          setActiveTagId(tag.id);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [parsed.mode, parsed.tags, checked]);

  // Close open rewrite menu on outside click or Escape
  useEffect(() => {
    if (!openRewriteId) return;
    const onDocClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.ann-rw-wrap')) return;
      setOpenRewriteId(null);
    };
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenRewriteId(null);
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onEsc);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onEsc);
    };
  }, [openRewriteId]);

  // Commit pointer drag on window pointerup
  useEffect(() => {
    const commitDrag = () => {
      const cur = dragRef.current;
      if (!cur) return;
      dragRef.current = null;
      setDragRange(null);

      const lo = Math.min(cur.start, cur.end);
      const hi = Math.max(cur.start, cur.end);
      const tagId = activeTagId || parsed.tags[0]?.id || 'mark';

      setUserMarks((prev) => {
        // Single-word click on an already-marked token removes that mark
        if (lo === hi) {
          const hitExisting = prev.find((m) => lo >= m.tokenStart && lo <= m.tokenEnd);
          if (hitExisting) {
            return prev.filter((m) => m.id !== hitExisting.id);
          }
        }
        // Remove any existing marks overlapping `[lo, hi]` and insert the new clean mark
        const kept = prev.filter((m) => m.tokenEnd < lo || m.tokenStart > hi);
        const created: UserMark = {
          id: buildUserMarkId(tagId, lo, hi),
          tagId,
          tokenStart: lo,
          tokenEnd: hi,
        };
        return [...kept, created].sort((a, b) => a.tokenStart - b.tokenStart);
      });
    };

    window.addEventListener('pointerup', commitDrag);
    window.addEventListener('pointercancel', commitDrag);
    return () => {
      window.removeEventListener('pointerup', commitDrag);
      window.removeEventListener('pointercancel', commitDrag);
    };
  }, [activeTagId, parsed.tags]);

  const shuffledRewriteOptions = useMemo(() => {
    const map = new Map<string, ShuffledOption[]>();
    if (parsed.mode !== 'rewrite') return map;
    for (const sp of parsed.spans) {
      map.set(sp.id, shuffleWithSeed(sp.alts ?? [sp.text], `${sp.id}|${sp.text}`));
    }
    return map;
  }, [parsed]);

  const handleCheck = () => {
    setOpenRewriteId(null);
    if (parsed.mode === 'mark') {
      const res = evaluateAnnotateSelection(parsed, userMarks);
      setMarkEval(res);
      const firstNoteworthy = res.missed[0]?.span.id ?? res.wrongTag[0]?.span.id ?? res.hits[0]?.span.id ?? null;
      setFocusedSpanId(firstNoteworthy);
      if (res.passed) {
        playUi('right');
        onSolved?.(res.clean);
      } else {
        playUi('wrong');
        onWrong?.();
      }
    } else {
      const res = evaluateAnnotateRewrite(parsed, chosenAlts);
      setRewriteEval(res);
      const firstNoteworthy = res.items.find((it) => !it.correct)?.span.id ?? res.items[0]?.span.id ?? null;
      setFocusedSpanId(firstNoteworthy);
      if (res.passed) {
        playUi('right');
        onSolved?.(res.clean);
      } else {
        playUi('wrong');
        onWrong?.();
      }
    }
  };

  const handleReset = () => {
    setMarkEval(null);
    setRewriteEval(null);
    setFocusedSpanId(null);
    setOpenRewriteId(null);
    if (parsed.mode === 'mark') {
      setUserMarks([]);
    } else {
      setChosenAlts({});
    }
  };

  // Precompute mark lookup by token index for fast rendering
  const userMarkByToken = useMemo(() => {
    const map = new Map<number, UserMark>();
    for (const m of userMarks) {
      for (let idx = m.tokenStart; idx <= m.tokenEnd; idx++) {
        map.set(idx, m);
      }
    }
    return map;
  }, [userMarks]);

  const dragLo = dragRange ? Math.min(dragRange.start, dragRange.end) : -1;
  const dragHi = dragRange ? Math.max(dragRange.start, dragRange.end) : -1;
  const activeColor = tagById.get(activeTagId)?.color ?? resolveTagColor(parsed.tags[0], 0);

  const renderMarkInteractiveText = () =>
    parsed.tokens.map((tok) => {
      if (tok.isNewline) return <br key={tok.index} />;
      const mark = userMarkByToken.get(tok.index);
      const inDrag = dragRange !== null && tok.index >= dragLo && tok.index <= dragHi;
      const markColor = mark ? tagById.get(mark.tagId)?.color ?? activeColor : activeColor;
      const isStart = mark ? tok.index === mark.tokenStart : false;
      const isEnd = mark ? tok.index === mark.tokenEnd : false;

      if (!tok.isWord) {
        // Render whitespace/punctuation cleanly; tint if inside an active mark or drag range
        const classes = ['ann-token'];
        if (inDrag) classes.push('drag-preview');
        else if (mark) classes.push('marked');
        return (
          <span
            key={tok.index}
            className={classes.join(' ')}
            style={mark || inDrag ? ({ '--ann-c': inDrag ? activeColor : markColor } as CSSProperties) : undefined}
          >
            {tok.text}
          </span>
        );
      }

      const classes = ['ann-token', 'word'];
      if (inDrag) classes.push('drag-preview');
      else if (mark) {
        classes.push('marked');
        if (isStart) classes.push('mark-start');
        if (isEnd) classes.push('mark-end');
      }

      return (
        <span
          key={tok.index}
          role="button"
          tabIndex={0}
          className={classes.join(' ')}
          style={mark || inDrag ? ({ '--ann-c': inDrag ? activeColor : markColor } as CSSProperties) : undefined}
          title={mark ? `${tagById.get(mark.tagId)?.label ?? mark.tagId} (Klick entfernt Markierung)` : undefined}
          onPointerDown={(e) => {
            if (e.button !== 0) return;
            e.preventDefault();
            const range = { start: tok.index, end: tok.index };
            dragRef.current = range;
            setDragRange(range);
          }}
          onPointerEnter={() => {
            if (!dragRef.current) return;
            const next = { start: dragRef.current.start, end: tok.index };
            dragRef.current = next;
            setDragRange(next);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              const tagId = activeTagId || parsed.tags[0]?.id || 'mark';
              setUserMarks((prev) => {
                const existing = prev.find((m) => tok.index >= m.tokenStart && tok.index <= m.tokenEnd);
                if (existing) return prev.filter((m) => m.id !== existing.id);
                return [...prev, { id: buildUserMarkId(tagId, tok.index, tok.index), tagId, tokenStart: tok.index, tokenEnd: tok.index }].sort(
                  (a, b) => a.tokenStart - b.tokenStart,
                );
              });
            }
          }}
        >
          {tok.text}
        </span>
      );
    });

  /** Builds ordered X-Ray segments for mark mode (expected spans + false positives + plain gaps). */
  const renderMarkXrayText = (ev: AnnotateMarkEval) => {
    type Segment =
      | { kind: 'expected'; result: AnnotateSpanResult; start: number; end: number }
      | { kind: 'fp'; mark: UserMark; start: number; end: number };

    const allResultSpans = [...ev.hits, ...ev.wrongTag, ...ev.missed];
    const segments: Segment[] = allResultSpans.map((result) => ({
      kind: 'expected',
      result,
      start: result.span.tokenStart,
      end: result.span.tokenEnd,
    }));

    for (const fp of ev.falsePositives) {
      // Avoid visual overlap if a false positive touches an expected span boundary
      const overlapsExpected = segments.some((s) => !(fp.tokenEnd < s.start || fp.tokenStart > s.end));
      if (!overlapsExpected) {
        segments.push({ kind: 'fp', mark: fp, start: fp.tokenStart, end: fp.tokenEnd });
      }
    }
    segments.sort((a, b) => a.start - b.start);

    const nodes: JSX.Element[] = [];
    let cursor = 0;

    const pushPlain = (from: number, to: number) => {
      for (let i = from; i < to; i++) {
        const tok = parsed.tokens[i];
        if (!tok) continue;
        nodes.push(tok.isNewline ? <br key={`pl_${i}`} /> : <Fragment key={`pl_${i}`}>{tok.text}</Fragment>);
      }
    };

    for (const seg of segments) {
      if (seg.start > cursor) pushPlain(cursor, seg.start);
      const start = Math.max(cursor, seg.start);
      if (start > seg.end) continue;
      const textChunk = parsed.tokens
        .slice(start, seg.end + 1)
        .map((t) => t.text)
        .join('');

      if (seg.kind === 'expected') {
        const { span, status } = seg.result;
        const tagMeta = tagById.get(span.tagId);
        const cls =
          status === 'hit'
            ? 'ann-xray-hit'
            : status === 'wrongTag'
              ? 'ann-xray-wrongtag'
              : 'ann-xray-missed';
        const pillCls = status === 'hit' ? 'hit' : status === 'wrongTag' ? 'wrongtag' : 'missed';
        const badgeIcon = status === 'hit' ? '✓' : status === 'wrongTag' ? '⇄' : '!';
        const tooltip = span.note
          ? `${tagMeta?.label ?? span.tagId}: ${span.note}`
          : `${tagMeta?.label ?? span.tagId} (${status === 'hit' ? 'Treffer' : status === 'wrongTag' ? 'Andere Kategorie' : 'Übersehen'})`;

        nodes.push(
          <span
            key={`xr_${span.id}`}
            role="button"
            tabIndex={0}
            className={`ann-xray-span ${cls}${focusedSpanId === span.id ? ' focused' : ''}`}
            title={tooltip}
            onClick={() => setFocusedSpanId(span.id)}
            onMouseEnter={() => setFocusedSpanId(span.id)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setFocusedSpanId(span.id);
              }
            }}
          >
            {textChunk}
            <span className={`ann-xray-pill ${pillCls}`}>
              {badgeIcon} {tagMeta?.label ?? span.tagId}
            </span>
          </span>,
        );
      } else {
        const fpTag = tagById.get(seg.mark.tagId);
        nodes.push(
          <span
            key={`fp_${seg.mark.id}`}
            className="ann-xray-span ann-xray-fp"
            title={`Fehlmarkierung (${fpTag?.label ?? seg.mark.tagId})`}
          >
            {textChunk}
            <span className="ann-xray-pill fp">✕ Falsch</span>
          </span>,
        );
      }
      cursor = seg.end + 1;
    }

    if (cursor < parsed.tokens.length) pushPlain(cursor, parsed.tokens.length);
    return nodes;
  };

  /** Renders rewrite mode prose (live interactive inline menus before check, X-Ray comparison after check). */
  const renderRewriteText = () => {
    const spansOrdered = [...parsed.spans].sort((a, b) => a.tokenStart - b.tokenStart);
    const nodes: JSX.Element[] = [];
    let cursor = 0;

    const pushPlain = (from: number, to: number) => {
      for (let i = from; i < to; i++) {
        const tok = parsed.tokens[i];
        if (!tok) continue;
        nodes.push(tok.isNewline ? <br key={`rw_pl_${i}`} /> : <Fragment key={`rw_pl_${i}`}>{tok.text}</Fragment>);
      }
    };

    for (const sp of spansOrdered) {
      if (sp.tokenStart > cursor) pushPlain(cursor, sp.tokenStart);

      const chosenIdx = chosenAlts[sp.id];
      const alts = sp.alts ?? [sp.text];
      const displayText = chosenIdx !== undefined && alts[chosenIdx] !== undefined ? alts[chosenIdx] : sp.text;

      if (rewriteEval) {
        const item = rewriteEval.items.find((it) => it.span.id === sp.id);
        const ok = Boolean(item?.correct);
        nodes.push(
          <span
            key={`rw_xr_${sp.id}`}
            role="button"
            tabIndex={0}
            className={`ann-xray-span ${ok ? 'ann-xray-hit' : 'ann-xray-missed'}${focusedSpanId === sp.id ? ' focused' : ''}`}
            title={sp.note ?? (ok ? 'Starke Formulierung gewählt!' : `Optimal: ${item?.bestText ?? ''}`)}
            onClick={() => setFocusedSpanId(sp.id)}
            onMouseEnter={() => setFocusedSpanId(sp.id)}
          >
            {displayText}
            <span className={`ann-xray-pill ${ok ? 'hit' : 'missed'}`}>
              {ok ? '✓ Treffer' : `→ ${item?.bestText ?? ''}`}
            </span>
          </span>,
        );
      } else {
        const isOpen = openRewriteId === sp.id;
        const opts = shuffledRewriteOptions.get(sp.id) ?? [];
        nodes.push(
          <span key={`rw_${sp.id}`} className="ann-rw-wrap">
            <button
              type="button"
              className={`ann-rw-pill${chosenIdx !== undefined ? ' chosen' : ''}${isOpen ? ' open' : ''}`}
              aria-expanded={isOpen}
              onClick={() => setOpenRewriteId(isOpen ? null : sp.id)}
            >
              <span>{displayText}</span>
              <IconEdit size={12} style={{ opacity: 0.7, flexShrink: 0 }} />
            </button>
            {isOpen && (
              <div className="ann-rw-menu" role="listbox" aria-label="Formulierungs-Varianten">
                <div className="ann-rw-menu-title">Formulierung wählen (Original: „{sp.text}“)</div>
                {opts.map((opt) => {
                  const selected = chosenIdx === opt.origIndex;
                  return (
                    <button
                      key={opt.origIndex}
                      type="button"
                      role="option"
                      aria-selected={selected}
                      className={`ann-rw-opt${selected ? ' selected' : ''}`}
                      onClick={() => {
                        setChosenAlts((prev) => ({ ...prev, [sp.id]: opt.origIndex }));
                        setOpenRewriteId(null);
                      }}
                    >
                      <span>{opt.text}</span>
                      {selected && <IconCheck size={14} />}
                    </button>
                  );
                })}
                {chosenIdx !== undefined && (
                  <button
                    type="button"
                    className="ann-rw-opt orig"
                    onClick={() => {
                      setChosenAlts((prev) => {
                        const next = { ...prev };
                        delete next[sp.id];
                        return next;
                      });
                      setOpenRewriteId(null);
                    }}
                  >
                    <span>Zurück zu Original: „{sp.text}“</span>
                    <IconClose size={13} />
                  </button>
                )}
              </div>
            )}
          </span>,
        );
      }

      cursor = sp.tokenEnd + 1;
    }

    if (cursor < parsed.tokens.length) pushPlain(cursor, parsed.tokens.length);
    return nodes;
  };

  // Build focused inspector details for X-Ray view
  const focusedMarkResult = useMemo(() => {
    if (!markEval || !focusedSpanId) return null;
    return [...markEval.hits, ...markEval.wrongTag, ...markEval.missed].find((r) => r.span.id === focusedSpanId) ?? null;
  }, [markEval, focusedSpanId]);

  const focusedRewriteResult = useMemo(() => {
    if (!rewriteEval || !focusedSpanId) return null;
    return rewriteEval.items.find((it) => it.span.id === focusedSpanId) ?? null;
  }, [rewriteEval, focusedSpanId]);

  const buildSpanCardContent = (span: AnnotateSpan) => {
    const tagLabel = tagById.get(span.tagId)?.label ?? span.tagId;
    if (parsed.mode === 'rewrite') {
      const best = (span.alts ?? [])[span.bestAlt ?? 0] ?? span.text;
      return {
        front: `Stil-Verbesserung: Wie lässt sich „${span.text}“ präziser formulieren?`,
        back: `Besser: „${best}“${span.note ? `\n\nBegründung: ${span.note}` : ''}`,
        hint: deckHint ?? task.sourceTitle,
      };
    }
    return {
      front: `Textanalyse (${tagLabel}): „${span.text}“`,
      back: `Kategorie: ${tagLabel}${span.note ? `\n\nErklärung: ${span.note}` : ''}${task.sourceTitle ? `\nQuelle: ${task.sourceTitle}` : ''}`,
      hint: deckHint ?? task.sourceTitle,
    };
  };

  const summaryCardContent = useMemo(() => {
    const lines = parsed.spans.slice(0, 6).map((sp) => {
      const tagLabel = tagById.get(sp.tagId)?.label ?? sp.tagId;
      if (parsed.mode === 'rewrite') {
        const best = (sp.alts ?? [])[sp.bestAlt ?? 0] ?? sp.text;
        return `• „${sp.text}“ → „${best}“${sp.note ? ` (${sp.note})` : ''}`;
      }
      return `• [${tagLabel}] „${sp.text}“${sp.note ? ` – ${sp.note}` : ''}`;
    });
    return {
      front: task.sourceTitle ? `${task.sourceTitle}: ${task.prompt}` : task.prompt,
      back: `${lines.join('\n')}${task.explain ? `\n\nFazit: ${task.explain}` : ''}`,
      hint: deckHint,
    };
  }, [parsed, tagById, task.prompt, task.sourceTitle, task.explain, deckHint]);

  const rewriteProgress = Object.keys(chosenAlts).length;
  const canCheck =
    parsed.mode === 'mark'
      ? userMarks.length > 0 || parsed.spans.length === 0
      : rewriteProgress > 0 || parsed.spans.length === 0;

  return (
    <div className="card ann-card">
      <style>{ANNOTATE_STYLES}</style>

      <div className="ann-head">
        <div>
          <p className="ann-prompt">{task.prompt}</p>
          <small className="muted">
            {parsed.mode === 'mark'
              ? 'Wähle oben einen Textmarker (oder Taste 1–5) und klicke bzw. ziehe über Wörter im Text. Nochmal klicken entfernt eine Markierung.'
              : 'Klicke auf die hervorgehobenen Textstellen, um live zwischen Formulierungs-Varianten zu wechseln.'}
          </small>
        </div>
        {task.sourceTitle && (
          <span className="ann-source-badge">
            <IconTag size={12} /> {task.sourceTitle}
          </span>
        )}
      </div>

      {parsed.mode === 'mark' && (
        <div className="ann-palette" role="toolbar" aria-label="Textmarker-Palette">
          {parsed.tags.map((tag, idx) => {
            const color = resolveTagColor(tag, idx);
            const active = activeTagId === tag.id;
            return (
              <button
                key={tag.id}
                type="button"
                className={`ann-tag-btn${active ? ' active' : ''}`}
                style={{ '--ann-c': color } as CSSProperties}
                aria-pressed={active}
                disabled={checked}
                onClick={() => setActiveTagId(tag.id)}
              >
                <span className="ann-tag-dot" aria-hidden="true" />
                <span>{tag.label}</span>
                {idx < 9 && <kbd className="ann-kbd">{idx + 1}</kbd>}
              </button>
            );
          })}
          <div className="ann-toolbar-meta">
            <span>
              {userMarks.length} {userMarks.length === 1 ? 'Stelle' : 'Stellen'} markiert
            </span>
            {!checked && userMarks.length > 0 && (
              <button type="button" className="btn ghost sm" onClick={() => setUserMarks([])}>
                Zurücksetzen
              </button>
            )}
          </div>
        </div>
      )}

      {parsed.mode === 'rewrite' && !checked && (
        <div className="ann-palette">
          <span className="muted small">
            Überarbeitet: <b>{rewriteProgress}</b> / {parsed.spans.length} Stellen
          </span>
          {rewriteProgress > 0 && (
            <button
              type="button"
              className="btn ghost sm"
              style={{ marginLeft: 'auto' }}
              onClick={() => {
                setChosenAlts({});
                setOpenRewriteId(null);
              }}
            >
              Alle zurücksetzen
            </button>
          )}
        </div>
      )}

      <div
        ref={canvasRef}
        className={`ann-canvas${checked ? ' xray' : ''}`}
        aria-label={checked ? 'Röntgen-Ansicht der Textanalyse' : 'Interaktiver Quelltext'}
      >
        {parsed.mode === 'mark'
          ? markEval
            ? renderMarkXrayText(markEval)
            : renderMarkInteractiveText()
          : renderRewriteText()}
      </div>

      <div className="ann-actions">
        <div className="ann-actions-left">
          {!checked ? (
            <button
              type="button"
              className="btn primary"
              data-primary
              disabled={!canCheck}
              onClick={handleCheck}
            >
              <IconEye size={15} /> Prüfen &amp; Röntgen-Ansicht
            </button>
          ) : (
            <button type="button" className="btn outline sm" onClick={handleReset}>
              <IconRefresh size={14} /> Nochmal versuchen
            </button>
          )}
          {solved && !checked && (
            <span className="ann-kpi ok">
              <IconCheck size={13} /> Bereits gelöst
            </span>
          )}
        </div>
        {checked && parsed.spans.length > 0 && (
          <div className="ann-actions-right">
            <SaveCardButton
              front={summaryCardContent.front}
              back={summaryCardContent.back}
              hint={summaryCardContent.hint}
              label="Stellen als Karte merken"
              compact
            />
          </div>
        )}
      </div>

      {markEval && (
        <div className={`ann-summary ${markEval.passed ? 'passed' : 'failed'}`}>
          <div className="ann-kpi-row">
            <span className={`ann-kpi ${markEval.passed ? 'ok' : 'warn'}`}>
              {markEval.passed ? <IconCheck size={13} /> : null}
              {markEval.clean
                ? 'Perfekt seziert!'
                : markEval.passed
                  ? `Stark gelöst (${markEval.score} % F1)`
                  : `Noch nicht ganz (${markEval.score} % F1)`}
            </span>
            <span className="ann-kpi ok">✓ {markEval.hits.length} Treffer</span>
            {markEval.wrongTag.length > 0 && (
              <span className="ann-kpi warn">⇄ {markEval.wrongTag.length} falsche Kategorie</span>
            )}
            {markEval.missed.length > 0 && (
              <span className="ann-kpi warn">! {markEval.missed.length} übersehen</span>
            )}
            {markEval.falsePositives.length > 0 && (
              <span className="ann-kpi bad">✕ {markEval.falsePositives.length} falsch markiert</span>
            )}
            <span className="muted small" style={{ marginLeft: 'auto' }}>
              Präzision {Math.round(markEval.precision * 100)} % · Recall {Math.round(markEval.recall * 100)} %
            </span>
          </div>

          {focusedMarkResult && (
            <div className="ann-inspector">
              <div className="ann-break-main">
                <div className="ann-break-quote">
                  „{focusedMarkResult.span.text}“ ·{' '}
                  <span style={{ color: tagById.get(focusedMarkResult.span.tagId)?.color }}>
                    {tagById.get(focusedMarkResult.span.tagId)?.label ?? focusedMarkResult.span.tagId}
                  </span>
                </div>
                <div className="ann-break-note">
                  {focusedMarkResult.status === 'wrongTag' && focusedMarkResult.matchedTagId && (
                    <span>
                      Du hattest <b>{tagById.get(focusedMarkResult.matchedTagId)?.label ?? focusedMarkResult.matchedTagId}</b> gewählt.{' '}
                    </span>
                  )}
                  {focusedMarkResult.span.note ??
                    (focusedMarkResult.status === 'hit'
                      ? 'Korrekt erkannt!'
                      : 'Wichtige Zielstelle im Text.')}
                </div>
              </div>
              <SaveCardButton
                {...buildSpanCardContent(focusedMarkResult.span)}
                label="Als Karte"
                compact
              />
            </div>
          )}

          {task.explain && <div className="ann-explain">{task.explain}</div>}

          <div className="ann-breakdown">
            {[...markEval.hits, ...markEval.wrongTag, ...markEval.missed]
              .sort((a, b) => a.span.tokenStart - b.span.tokenStart)
              .map((res) => {
                const tag = tagById.get(res.span.tagId);
                const card = buildSpanCardContent(res.span);
                return (
                  <div
                    key={res.span.id}
                    className={`ann-break-item${focusedSpanId === res.span.id ? ' active' : ''}`}
                    onClick={() => setFocusedSpanId(res.span.id)}
                  >
                    <div className="ann-break-main">
                      <div className="ann-break-quote">
                        <span
                          className={`ann-xray-pill ${res.status === 'hit' ? 'hit' : 'missed'}`}
                          style={{ marginLeft: 0, marginRight: 6 }}
                        >
                          {res.status === 'hit' ? '✓' : res.status === 'wrongTag' ? '⇄' : '!'} {tag?.label ?? res.span.tagId}
                        </span>
                        „{res.span.text}“
                      </div>
                      {res.span.note && <div className="ann-break-note">{res.span.note}</div>}
                    </div>
                    <SaveCardButton front={card.front} back={card.back} hint={card.hint} label="Karte" compact />
                  </div>
                );
              })}

            {markEval.falsePositives.map((fp) => (
              <div key={fp.id} className="ann-break-item">
                <div className="ann-break-main">
                  <div className="ann-break-quote">
                    <span className="ann-xray-pill fp" style={{ marginLeft: 0, marginRight: 6 }}>
                      ✕ Fehlmarkierung
                    </span>
                    „{excerptForTokens(parsed.tokens, fp.tokenStart, fp.tokenEnd)}“
                  </div>
                  <div className="ann-break-note">
                    Markiert als {tagById.get(fp.tagId)?.label ?? fp.tagId} – gehört nicht zu den gesuchten Stellen.
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {rewriteEval && (
        <div className={`ann-summary ${rewriteEval.passed ? 'passed' : 'failed'}`}>
          <div className="ann-kpi-row">
            <span className={`ann-kpi ${rewriteEval.passed ? 'ok' : 'warn'}`}>
              {rewriteEval.passed ? <IconCheck size={13} /> : null}
              {rewriteEval.clean
                ? 'Alle Formulierungen optimal geschärft!'
                : `${rewriteEval.correctCount} / ${rewriteEval.total} optimal (${rewriteEval.score} %)`}
            </span>
          </div>

          {focusedRewriteResult && (
            <div className="ann-inspector">
              <div className="ann-break-main">
                <div className="ann-break-quote">
                  „{focusedRewriteResult.span.text}“ → „{focusedRewriteResult.bestText}“
                </div>
                <div className="ann-break-note">
                  {focusedRewriteResult.correct
                    ? 'Treffende Wahl für Tonfall und Präzision.'
                    : `Deine Wahl: „${focusedRewriteResult.chosenText}“.`}
                  {focusedRewriteResult.span.note ? ` ${focusedRewriteResult.span.note}` : ''}
                </div>
              </div>
              <SaveCardButton
                {...buildSpanCardContent(focusedRewriteResult.span)}
                label="Als Karte"
                compact
              />
            </div>
          )}

          {task.explain && <div className="ann-explain">{task.explain}</div>}

          <div className="ann-breakdown">
            {rewriteEval.items.map((it) => {
              const card = buildSpanCardContent(it.span);
              return (
                <div
                  key={it.span.id}
                  className={`ann-break-item${focusedSpanId === it.span.id ? ' active' : ''}`}
                  onClick={() => setFocusedSpanId(it.span.id)}
                >
                  <div className="ann-break-main">
                    <div className="ann-break-quote">
                      <span
                        className={`ann-xray-pill ${it.correct ? 'hit' : 'missed'}`}
                        style={{ marginLeft: 0, marginRight: 6 }}
                      >
                        {it.correct ? '✓ Optimal' : '! Besser'}
                      </span>
                      „{it.span.text}“ → „{it.bestText}“
                    </div>
                    {it.span.note && <div className="ann-break-note">{it.span.note}</div>}
                  </div>
                  <SaveCardButton front={card.front} back={card.back} hint={card.hint} label="Karte" compact />
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
