import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getCompletions, type CompletionItem, type CompletionResult } from '../lib/codeComplete';
import { highlightCode } from '../lib/javaHighlight';
import { usePhone } from '../lib/phone';

const PAIRS: Record<string, string> = { '(': ')', '[': ']', '{': '}', '"': '"', "'": "'" };

const KIND_BADGE: Record<CompletionItem['kind'], string> = {
  fn: 'fn',
  kw: 'kw',
  snip: '⧉',
  var: 'x',
  table: 'tbl',
  col: 'col',
};

/**
 * Syntax-highlighted code editor with line numbers, live VS-Code-style autocomplete popup
 * (keywords, functions, snippets, SQL schema tables/columns, local identifiers),
 * error-line highlighting, Tab/Shift+Tab indent, smart Enter, bracket auto-closing, Ctrl+Enter run, and phone quick-keys.
 */
export function CodeEditor({
  value,
  onChange,
  onRun,
  label = 'Code',
  lang = 'java',
  sqlSchema,
  errorLine,
}: {
  value: string;
  onChange: (v: string) => void;
  onRun?: () => void;
  label?: string;
  lang?: string;
  sqlSchema?: string;
  errorLine?: number | null;
}) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const hl = useRef<HTMLPreElement>(null);
  const phone = usePhone();
  const lines = value.split('\n').length;

  const [comp, setComp] = useState<(CompletionResult & { line: number; col: number }) | null>(null);
  const [compIdx, setCompIdx] = useState(0);

  // The text field always has exactly the size of the code (height and width), so it never scrolls by itself –
  // otherwise the cursor and the coloured text behind it drift apart. The whole editor scrolls sideways instead.
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const area = el.parentElement;
    el.style.height = '0px';
    el.style.width = '0px';
    el.style.height = `${el.scrollHeight}px`;
    el.style.width = `${Math.max(area?.clientWidth ?? 0, el.scrollWidth)}px`;
    el.scrollTop = 0;
    el.scrollLeft = 0;
  }, [value]);

  // Close popup when language changes
  useEffect(() => {
    setComp(null);
  }, [lang]);

  const updateCompletion = (nextVal: string, cursor: number, force = false) => {
    const res = getCompletions(nextVal, cursor, lang, { sqlSchema, force });
    if (!res) {
      setComp(null);
      return;
    }
    const before = nextVal.slice(0, cursor);
    const line = before.split('\n').length - 1;
    const col = before.length - (before.lastIndexOf('\n') + 1);
    setComp({ ...res, line, col });
    setCompIdx(0);
  };

  /** Replaces the selection with `text` (keeps undo working where the browser allows it). */
  const insert = (text: string, cursorBack = 0) => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const { selectionStart: a, selectionEnd: b } = el;
    const endPos = a + text.length - cursorBack;
    if (!document.execCommand?.('insertText', false, text)) {
      const next = value.slice(0, a) + text + value.slice(b);
      onChange(next);
      requestAnimationFrame(() => el.setSelectionRange(endPos, endPos));
    } else if (cursorBack > 0) {
      requestAnimationFrame(() => el.setSelectionRange(endPos, endPos));
    }
  };

  const applyCompletion = (item: CompletionItem) => {
    const el = ref.current;
    if (!el || !comp) return;
    const cursor = el.selectionStart;
    // Indent multi-line snippets to match current line indentation
    const lineStart = value.lastIndexOf('\n', comp.from - 1) + 1;
    const baseIndent = /^\s*/.exec(value.slice(lineStart, comp.from))?.[0] ?? '';
    const text = item.insert.includes('\n')
      ? item.insert
          .split('\n')
          .map((ln, idx) => (idx === 0 ? ln : baseIndent + ln))
          .join('\n')
      : item.insert;
    const next = value.slice(0, comp.from) + text + value.slice(cursor);
    const pos = comp.from + text.length - (item.cursorBack ?? 0);
    setComp(null);
    onChange(next);
    requestAnimationFrame(() => {
      el.focus();
      el.setSelectionRange(pos, pos);
    });
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const el = e.currentTarget;

    // Ctrl+Space: manually open autocomplete popup
    if ((e.ctrlKey || e.metaKey) && e.code === 'Space') {
      e.preventDefault();
      updateCompletion(value, el.selectionStart, true);
      return;
    }

    // Active autocomplete navigation
    if (comp && comp.items.length > 0) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setCompIdx((i) => (i + 1) % comp.items.length);
        return;
      }
      if (e.key === 'ArrowUp') {
        e.preventDefault();
        setCompIdx((i) => (i - 1 + comp.items.length) % comp.items.length);
        return;
      }
      if ((e.key === 'Tab' && !e.shiftKey) || (e.key === 'Enter' && !e.ctrlKey && !e.metaKey)) {
        e.preventDefault();
        applyCompletion(comp.items[compIdx] ?? comp.items[0]);
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setComp(null);
        return;
      }
    }

    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter' && onRun) {
      e.preventDefault();
      setComp(null);
      onRun();
      return;
    }
    if (e.key === 'Tab' && !e.shiftKey) {
      e.preventDefault();
      insert('    ');
    } else if (e.key === 'Tab' && e.shiftKey) {
      // Shift+Tab: unindent current line by up to 4 spaces
      e.preventDefault();
      const lineStart = value.lastIndexOf('\n', el.selectionStart - 1) + 1;
      const spaces = /^ {1,4}/.exec(value.slice(lineStart))?.[0].length ?? 0;
      if (spaces > 0) {
        const next = value.slice(0, lineStart) + value.slice(lineStart + spaces);
        const pos = Math.max(lineStart, el.selectionStart - spaces);
        onChange(next);
        requestAnimationFrame(() => el.setSelectionRange(pos, pos));
      }
    } else if (e.key === 'Enter') {
      const before = value.slice(0, el.selectionStart);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      const indent = /^\s*/.exec(line)![0] + ((lang === 'python' ? /:\s*$/ : /\{\s*$/).test(line) ? '    ' : '');
      e.preventDefault();
      insert('\n' + indent);
    } else if (e.key === '}') {
      // closing brace on an otherwise empty line: one level back
      const before = value.slice(0, el.selectionStart);
      const line = before.slice(before.lastIndexOf('\n') + 1);
      if (/^\s{4,}$/.test(line)) {
        e.preventDefault();
        el.setSelectionRange(el.selectionStart - 4, el.selectionStart);
        insert('}');
      }
    } else if (!e.ctrlKey && !e.metaKey && !e.altKey && PAIRS[e.key]) {
      const close = PAIRS[e.key];
      const { selectionStart: a, selectionEnd: b } = el;
      const nextCh = value[b] ?? '';
      // Skip over existing closing quote/bracket if user types it
      if (a === b && (e.key === '"' || e.key === "'") && nextCh === e.key) {
        e.preventDefault();
        el.setSelectionRange(a + 1, a + 1);
      } else if (a !== b) {
        e.preventDefault();
        insert(e.key + value.slice(a, b) + close, 1);
      } else if (!nextCh || /[\s)\]}:,;]/.test(nextCh)) {
        e.preventDefault();
        insert(e.key + close, 1);
      }
    }
  };

  return (
    <div className="code-editor">
      <div className="code-gutter" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className={errorLine === i + 1 ? 'err-line' : undefined}>
            {i + 1}
          </span>
        ))}
      </div>
      <div className="code-area">
        {/* the highlighted copy behind the transparent text field */}
        <pre ref={hl} className="code-hl" aria-hidden="true" dangerouslySetInnerHTML={{ __html: highlightCode(value, lang) + '\n' }} />
        <textarea
          ref={ref}
          className="code-input"
          value={value}
          onChange={(e) => {
            const next = e.target.value;
            const pos = e.target.selectionStart ?? next.length;
            onChange(next);
            updateCompletion(next, pos, false);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => {
            window.setTimeout(() => setComp(null), 120);
          }}
          onClick={() => setComp(null)}
          onScroll={(e) => {
            // never scroll inside the field (it is as big as the code) – if a browser tries, back to the start
            const el = e.currentTarget;
            if (el.scrollTop || el.scrollLeft) {
              el.scrollTop = 0;
              el.scrollLeft = 0;
            }
          }}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          aria-label={label}
          rows={Math.max(8, lines + 1)}
        />
        {comp && comp.items.length > 0 && (
          <div
            className="code-ac"
            role="listbox"
            aria-label="Befehls-Vorschläge"
            style={{
              top: `calc(10px + ${(comp.line + 1) * 1.55}em)`,
              left: `min(calc(12px + ${Math.min(comp.col, 38)}ch), calc(100% - 240px))`,
            }}
          >
            {comp.items.map((item, idx) => (
              <button
                key={item.label + idx}
                type="button"
                role="option"
                aria-selected={idx === compIdx}
                className={`code-ac-item${idx === compIdx ? ' on' : ''}`}
                onMouseDown={(e) => {
                  e.preventDefault();
                  applyCompletion(item);
                }}
                onMouseEnter={() => setCompIdx(idx)}
              >
                <span className={`code-ac-kind k-${item.kind}`}>{KIND_BADGE[item.kind]}</span>
                <span className="code-ac-label">{item.label}</span>
                <span className="code-ac-detail">{item.detail}</span>
              </button>
            ))}
            <div className="code-ac-hint">
              <span>Tab / Enter</span> übernehmen · <span>Esc</span> schließen
            </div>
          </div>
        )}
      </div>
      {phone && (
        <div className="code-keys">
          {['    ', '{', '}', '(', ')', ';', '=', '<', '>', '[', ']', '"', '.', '+', '-'].map((k) => (
            <button key={k} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => insert(k)}>
              {k === '    ' ? '⇥' : k}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
