import { useMemo, useState } from 'react';
import { strToU8, zipSync } from 'fflate';
import { htmlToText, textToHtml } from '../lib/content';
import { mediaGet, mediaUrl } from '../lib/db';
import {
  buildPrintHtml,
  extractPrintMediaIds,
  hardestCards,
  type PrintHtmlOptions,
  type PrintKatexSupport,
  type PrintLayout,
} from '../lib/deckTools';
import { exportApkg, inTauri, isAndroid } from '../lib/desktop';
import { diagramsToSvg } from '../lib/diagram';
import { splitMath } from '../lib/emphasis';
import { pushToast } from '../lib/jobs';
import { toAnkiTags } from '../lib/marks';
import { useStore, type Deck } from '../lib/store';
import { download } from '../lib/util';
import { Modal } from './Modal';
import { ShareDialog } from './ShareDialog';

const csvCell = (s: string) => `"${s.replace(/"/g, '""')}"`;

// ---------- Client-side Anki (.apkg) exporter for Web & Android (sql.js + fflate) ----------

const ANKI_BASE_CSS = `.card { font-family: arial, sans-serif; font-size: 20px; text-align: center; color: black; background-color: white; }
img { max-width: 100%; height: auto; }
.cloze { font-weight: bold; color: blue; }
.io-wrap { position: relative; display: inline-block; max-width: 100%; }
.io-wrap img { display: block; max-width: 100%; height: auto; }
.io-overlay { position: absolute; left: 0; top: 0; width: 100%; height: 100%; }
.io-active { fill: #ff8e8e; stroke: #212121; stroke-width: 1.5px; }
.io-inactive { fill: #ffeba2; stroke: #212121; stroke-width: 1.5px; }
.io-revealed { fill: rgba(255,142,142,.12); stroke: #e5484d; stroke-width: 2.5px; }`;

const ANKI_SCHEMA = `
CREATE TABLE col (id integer primary key, crt integer not null, mod integer not null, scm integer not null, ver integer not null, dty integer not null, usn integer not null, ls integer not null, conf text not null, models text not null, decks text not null, dconf text not null, tags text not null);
CREATE TABLE notes (id integer primary key, guid text not null, mid integer not null, mod integer not null, usn integer not null, tags text not null, flds text not null, sfld integer not null, csum integer not null, flags integer not null, data text not null);
CREATE TABLE cards (id integer primary key, nid integer not null, did integer not null, ord integer not null, mod integer not null, usn integer not null, type integer not null, queue integer not null, due integer not null, ivl integer not null, factor integer not null, reps integer not null, lapses integer not null, left integer not null, odue integer not null, odid integer not null, flags integer not null, data text not null);
CREATE TABLE revlog (id integer primary key, cid integer not null, usn integer not null, ivl integer not null, lastIvl integer not null, factor integer not null, time integer not null, type integer not null);
CREATE TABLE graves (usn integer not null, oid integer not null, type integer not null);
CREATE INDEX ix_notes_usn on notes (usn);
CREATE INDEX ix_cards_usn on cards (usn);
CREATE INDEX ix_cards_nid on cards (nid);
CREATE INDEX ix_cards_sched on cards (did, queue, due);
CREATE INDEX ix_revlog_cid on revlog (cid);
CREATE INDEX ix_notes_csum on notes (csum);`;

const EXT_MAP: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/gif': 'gif',
  'image/webp': 'webp',
  'image/svg+xml': 'svg',
  'image/bmp': 'bmp',
  'image/avif': 'avif',
  'audio/mpeg': 'mp3',
  'audio/ogg': 'ogg',
  'audio/wav': 'wav',
  'audio/mp4': 'm4a',
  'audio/aac': 'aac',
  'audio/flac': 'flac',
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'font/ttf': 'ttf',
  'font/otf': 'otf',
  'font/woff': 'woff',
  'font/woff2': 'woff2',
};

const ANKI_GUID_ALPHA = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!#$%&()*+,-./:;<=>?@[]^_`{|}~';

function ankiGuid(): string {
  const bytes = new Uint8Array(10);
  if (typeof crypto !== 'undefined' && crypto.getRandomValues) {
    crypto.getRandomValues(bytes);
  } else {
    for (let i = 0; i < 10; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  let out = '';
  for (let i = 0; i < 10; i++) out += ANKI_GUID_ALPHA[bytes[i] % ANKI_GUID_ALPHA.length];
  return out;
}

async function ankiFieldCsum(text: string): Promise<number> {
  try {
    if (typeof crypto !== 'undefined' && crypto.subtle) {
      const digest = await crypto.subtle.digest('SHA-1', new TextEncoder().encode(text));
      const view = new DataView(digest);
      return view.getUint32(0, false);
    }
  } catch {
    /* fallback below */
  }
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

async function buildApkgClient(deck: Deck): Promise<Uint8Array> {
  const [{ default: initSqlJs }, { default: wasmUrl }] = await Promise.all([
    import('sql.js'),
    import('sql.js/dist/sql-wasm.wasm?url'),
  ]);
  const SQL = await initSqlJs({ locateFile: () => wasmUrl });
  const db = new SQL.Database();
  const nowMs = Date.now();
  const now = Math.floor(nowMs / 1000);
  const did = nowMs;

  const mediaNames = new Map<string, string>();
  const mediaFiles: { name: string; bytes: Uint8Array }[] = [];

  const ensureMedia = async (id: string): Promise<string | null> => {
    const cached = mediaNames.get(id);
    if (cached) return cached;
    const rec = await mediaGet(id);
    if (!rec) return null;
    const bytes = new Uint8Array(await rec.blob.arrayBuffer());
    const ext = EXT_MAP[rec.type] ?? 'bin';
    const name = `merkora-${id}.${ext}`;
    mediaNames.set(id, name);
    mediaFiles.push({ name, bytes });
    return name;
  };

  // Preload all referenced media IDs in cards and CSS
  const refs = new Set<string>(extractPrintMediaIds(deck.cards));
  for (const css of Object.values(deck.styles ?? {})) {
    for (const m of css.matchAll(/merkora-media:([A-Za-z0-9_-]+)/g)) {
      if (m[1]) refs.add(m[1]);
    }
  }
  await Promise.all([...refs].map((id) => ensureMedia(id)));

  const rewriteCss = (s: string) =>
    s.replace(/merkora-media:([A-Za-z0-9_-]+)/g, (_m, id: string) => mediaNames.get(id) ?? '');

  const rewriteHtml = (s: string) => {
    const withAudio = s.replace(
      /<audio[^>]*data-media=["']([A-Za-z0-9_-]+)["'][^>]*>\s*<\/audio>/gi,
      (_m, id: string) => {
        const n = mediaNames.get(id);
        return n ? `[sound:${n}]` : '';
      },
    );
    const withImg = withAudio.replace(/data-media=["']([A-Za-z0-9_-]+)["']/gi, (_m, id: string) => {
      const n = mediaNames.get(id);
      return n ? `src="${n}"` : '';
    });
    return rewriteCss(withImg);
  };

  const modelIds = new Map<string, number>();
  const models: Record<string, unknown> = {};
  const modelFor = (key: string, css: string): number => {
    const existing = modelIds.get(key);
    if (existing !== undefined) return existing;
    const id = nowMs + 1 + modelIds.size;
    const fld = (name: string, ord: number) => ({
      name,
      ord,
      sticky: false,
      rtl: false,
      font: 'Arial',
      size: 20,
      media: [],
    });
    const name = key ? `Merkora (${modelIds.size + 1})` : 'Merkora';
    models[String(id)] = {
      id,
      name,
      type: 0,
      mod: now,
      usn: -1,
      sortf: 0,
      did,
      tmpls: [
        {
          name: 'Karte 1',
          ord: 0,
          qfmt: '{{Vorderseite}}',
          afmt: '{{FrontSide}}\n\n<hr id=answer>\n\n{{Rückseite}}',
          did: null,
          bqfmt: '',
          bafmt: '',
        },
      ],
      flds: [fld('Vorderseite', 0), fld('Rückseite', 1)],
      css: `${ANKI_BASE_CSS}\n${rewriteCss(css)}`,
      latexPre:
        '\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n',
      latexPost: '\\end{document}',
      latexsvg: false,
      req: [[0, 'any', [0]]],
      tags: [],
      vers: [],
    };
    modelIds.set(key, id);
    return id;
  };

  try {
    db.run(ANKI_SCHEMA);
    const noteStmt = db.prepare('INSERT INTO notes VALUES (?, ?, ?, ?, -1, ?, ?, ?, ?, 0, "")');
    const cardStmt = db.prepare('INSERT INTO cards VALUES (?, ?, ?, 0, ?, -1, 0, 0, ?, 0, 0, 0, 0, 0, 0, 0, 0, "")');
    try {
      for (let i = 0; i < deck.cards.length; i++) {
        const c = deck.cards[i];
        const key = c.styleId ?? '';
        const css = deck.styles?.[key] ?? '';
        const mid = modelFor(key, css);
        const frontRaw = c.html ? diagramsToSvg(c.front) : textToHtml(c.front);
        const backRaw = c.html ? diagramsToSvg(c.back) : textToHtml(c.back);
        const front = rewriteHtml(frontRaw);
        const back = rewriteHtml(backRaw);
        const sfld = front.replace(/<[^>]*>/g, '').trim();
        const ankiTags = toAnkiTags(c.tags, c.marked);
        const tags = ankiTags.length ? ` ${ankiTags.join(' ')} ` : '';
        const nid = nowMs + i;
        const csum = await ankiFieldCsum(sfld);
        noteStmt.run([nid, ankiGuid(), mid, now, tags, `${front}\x1f${back}`, sfld, csum]);
        cardStmt.run([nid, nid, did, now, i + 1]);
      }
    } finally {
      noteStmt.free();
      cardStmt.free();
    }

    const deckEntry = (id: number, name: string) => ({
      id,
      name,
      mod: now,
      usn: -1,
      lrnToday: [0, 0],
      revToday: [0, 0],
      newToday: [0, 0],
      timeToday: [0, 0],
      collapsed: false,
      browserCollapsed: false,
      desc: '',
      dyn: 0,
      conf: 1,
      extendNew: 0,
      extendRev: 0,
    });
    const decksJson = JSON.stringify({ '1': deckEntry(1, 'Default'), [String(did)]: deckEntry(did, deck.name) });
    const dconfJson = JSON.stringify({
      '1': {
        id: 1,
        name: 'Default',
        mod: 0,
        usn: 0,
        maxTaken: 60,
        autoplay: true,
        timer: 0,
        replayq: true,
        dyn: false,
        new: { delays: [1.0, 10.0], ints: [1, 4, 0], initialFactor: 2500, order: 1, perDay: 20, bury: false },
        rev: { perDay: 200, ease4: 1.3, maxIvl: 36500, hardFactor: 1.2, bury: false },
        lapse: { delays: [10.0], mult: 0.0, minInt: 1, leechFails: 8, leechAction: 1 },
      },
    });
    const confJson = JSON.stringify({
      activeDecks: [1],
      curDeck: 1,
      newSpread: 0,
      collapseTime: 1200,
      timeLim: 0,
      estTimes: true,
      dueCounts: true,
      curModel: null,
      nextPos: deck.cards.length + 1,
      sortType: 'noteFld',
      sortBackwards: false,
    });
    const crt = now - (now % 86400);
    db.run('INSERT INTO col VALUES (1, ?, ?, ?, 11, 0, 0, 0, ?, ?, ?, ?, "{}")', [
      crt,
      nowMs,
      nowMs,
      confJson,
      JSON.stringify(models),
      decksJson,
      dconfJson,
    ]);

    const colBytes = db.export();
    const manifest: Record<string, string> = {};
    const zipEntries: Record<string, Uint8Array> = { 'collection.anki2': colBytes };
    mediaFiles.forEach((f, idx) => {
      manifest[String(idx)] = f.name;
      zipEntries[String(idx)] = f.bytes;
    });
    zipEntries.media = strToU8(JSON.stringify(manifest));
    return zipSync(zipEntries);
  } finally {
    db.close();
  }
}

async function loadKatexPrintSupport(): Promise<PrintKatexSupport | undefined> {
  try {
    const [katexMod, cssMod] = await Promise.all([
      import('katex'),
      import('katex/dist/katex.min.css?inline'),
    ]);
    const api =
      (katexMod as unknown as { default?: PrintKatexSupport }).default ??
      (katexMod as unknown as PrintKatexSupport);
    if (api?.renderToString) {
      return {
        renderToString: api.renderToString.bind(api),
        css: (cssMod as { default?: string }).default ?? '',
      };
    }
  } catch {
    /* clean fallback without KaTeX */
  }
  return undefined;
}

/** Export a deck: full Exam-Guide PDF, share, Anki package (Desktop, Web & Android), CSV table, or printable study sheet. */
export function ExportDialog({ deck, onClose }: { deck: Deck; onClose: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [share, setShare] = useState(false);
  const [printLayout, setPrintLayout] = useState<PrintLayout>('guide');
  const [weakOnly, setWeakOnly] = useState(false);

  const course = useStore((s) => s.data.courses.find((c) => c.id === deck.courseId));
  const courseNotes = useStore((s) => (s.data.courseNotes ?? []).filter((n) => n.courseId === deck.courseId));
  const weakCount = useMemo(() => {
    const hard = new Set(hardestCards(deck.cards, deck.cards.length).map((c) => c.id));
    for (const c of deck.cards) {
      if (!c.suspended && c.marked) hard.add(c.id);
    }
    return hard.size;
  }, [deck.cards]);

  const csv = () => {
    const text = (c: Deck['cards'][number], side: string) => (c.html ? htmlToText(side) : side);
    const rows = [
      ['Vorderseite', 'Rückseite', 'Tags'],
      ...deck.cards.map((c) => [text(c, c.front), text(c, c.back), toAnkiTags(c.tags, c.marked).join(' ')]),
    ];
    download(`${deck.name}.csv`, '\uFEFF' + rows.map((r) => r.map(csvCell).join(';')).join('\r\n'), 'text/csv');
    onClose();
  };

  const printSheet = async (layoutOverride?: PrintLayout, forceFullGuide = false) => {
    setBusy(true);
    setError('');
    try {
      const targetLayout = layoutOverride ?? printLayout;
      const includeNotes = targetLayout === 'guide' ? courseNotes : [];
      const activeWeakOnly = forceFullGuide ? false : weakOnly;

      // Resolve embedded data-media image URLs via mediaUrl
      const mediaIds = extractPrintMediaIds(deck.cards);
      const mediaUrls: Record<string, string> = {};
      if (mediaIds.length > 0) {
        const resolved = await Promise.all(mediaIds.map(async (id) => [id, await mediaUrl(id)] as const));
        for (const [id, url] of resolved) {
          if (url) mediaUrls[id] = url;
        }
      }

      // Lazy-load KaTeX when formulas exist in cards, summary, or course notes
      const textHasMath = (s?: string) => !!s && splitMath(s).some((p) => p.math);
      const needsMath =
        textHasMath(deck.summary) ||
        deck.cards.some((c) => textHasMath(c.front) || textHasMath(c.back) || textHasMath(c.hint)) ||
        includeNotes.some((n) => textHasMath(n.body) || textHasMath(n.cues) || textHasMath(n.summary));
      const katex = needsMath ? await loadKatexPrintSupport() : undefined;

      const opts: PrintHtmlOptions = {
        katex,
        mediaUrls,
        courseName: course?.name,
        notes: includeNotes,
        weakOnly: activeWeakOnly,
      };
      const html = buildPrintHtml(deck, targetLayout, opts);
      const w = window.open('', '_blank', 'width=960,height=760');
      if (!w) {
        download(`${deck.name}-${targetLayout === 'guide' ? 'pruefungs-guide' : 'druck'}.html`, html, 'text/html');
        pushToast({ text: 'Druck-Datei heruntergeladen – einfach im Browser öffnen & als PDF drucken.', ok: true });
        onClose();
        return;
      }
      w.document.open();
      w.document.write(html);
      w.document.close();
      setTimeout(() => {
        w.focus();
        w.print();
      }, 320);
      onClose();
    } catch (e) {
      setError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  const apkg = async () => {
    setBusy(true);
    setError('');
    try {
      if (inTauri && !isAndroid) {
        const path = await exportApkg({
          name: deck.name,
          cards: deck.cards.map((c) => ({
            // diagrams become finished SVG so Anki shows them without Merkora
            front: c.html ? diagramsToSvg(c.front) : textToHtml(c.front),
            back: c.html ? diagramsToSvg(c.back) : textToHtml(c.back),
            tags: toAnkiTags(c.tags, c.marked),
            styleId: c.styleId,
          })),
          styles: deck.styles ?? {},
        });
        pushToast({ text: `Anki-Paket gespeichert: ${path}`, ok: true });
      } else {
        const bytes = await buildApkgClient(deck);
        download(
          `${deck.name}.apkg`,
          new Blob([bytes as unknown as BlobPart], { type: 'application/octet-stream' }),
          'application/octet-stream',
        );
        pushToast({ text: `Anki-Paket „${deck.name}.apkg“ erstellt.`, ok: true });
      }
      onClose();
    } catch (e) {
      setError(String((e as Error)?.message ?? e));
    } finally {
      setBusy(false);
    }
  };

  if (share) return <ShareDialog deck={deck} onClose={onClose} />;
  const activeCount = deck.cards.filter((c) => !c.suspended).length;
  return (
    <Modal title={`„${deck.name}“ exportieren`} onClose={onClose}>
      <div className="export-options">
        <button
          type="button"
          className="start-option"
          onClick={() => void printSheet('guide', true)}
          disabled={busy}
        >
          <b>📚 Kompletter Prüfungs-Guide (Druck-PDF)</b>
          <small>
            {courseNotes.length > 0 ? `${courseNotes.length} Kursnotizen + ` : ''}
            {activeCount} Karten{weakCount > 0 ? ` (${weakCount} Fokus-Karten hervorgehoben)` : ''} + Formelsammlung, Bilder &amp; SVG-Diagramme – fertig zum Drucken oder Speichern als PDF.
          </small>
        </button>
        <button type="button" className="start-option" onClick={() => setShare(true)} disabled={busy}>
          <b>Mit Freunden teilen (.merkora)</b>
          <small>Karten und Probeprüfung – Freunde öffnen die Datei in Merkora und können ihre Note mit deiner vergleichen.</small>
        </button>
        <button type="button" className="start-option" onClick={() => void apkg()} disabled={busy}>
          <b>{busy ? 'Wird erstellt …' : 'Anki-Paket (.apkg)'}</b>
          <small>Mit Bildern, Tönen, Diagrammen und Aussehen – in Anki über „Datei › Importieren“ öffnen (Desktop, Web &amp; Android).</small>
        </button>
        <button type="button" className="start-option" onClick={csv} disabled={busy}>
          <b>Tabelle (.csv)</b>
          <small>Nur Text: Vorderseite, Rückseite, Tags – für Excel, Numbers oder andere Apps.</small>
        </button>
        <div className="export-print-box">
          <b>📄 Druck- &amp; PDF-Lernzettel</b>
          <small className="muted">Mit KaTeX-Formeln, Bildern &amp; Diagrammen – über den Druckdialog direkt als PDF speicherbar.</small>
          <div className="row-gap" style={{ flexWrap: 'wrap' }}>
            <div className="seg sm" role="radiogroup" aria-label="Drucklayout">
              <button
                type="button"
                role="radio"
                aria-checked={printLayout === 'guide'}
                className={printLayout === 'guide' ? 'on' : ''}
                onClick={() => setPrintLayout('guide')}
              >
                Prüfungs-Guide
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={printLayout === 'table'}
                className={printLayout === 'table' ? 'on' : ''}
                onClick={() => setPrintLayout('table')}
              >
                Tabelle
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={printLayout === 'fold'}
                className={printLayout === 'fold' ? 'on' : ''}
                onClick={() => setPrintLayout('fold')}
              >
                Falt-Zettel
              </button>
              <button
                type="button"
                role="radio"
                aria-checked={printLayout === 'cards'}
                className={printLayout === 'cards' ? 'on' : ''}
                onClick={() => setPrintLayout('cards')}
              >
                Ausschneide-Karten
              </button>
            </div>
            <button type="button" className="btn primary sm" onClick={() => void printSheet()} disabled={busy}>
              {busy ? 'Vorbereiten …' : 'Drucken / PDF'}
            </button>
          </div>
          {weakCount > 0 && (
            <label className="small muted" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 6, cursor: 'pointer' }}>
              <input type="checkbox" checked={weakOnly} onChange={(e) => setWeakOnly(e.target.checked)} />
              Nur schwierige &amp; markierte Karten ({weakCount}) drucken
            </label>
          )}
        </div>
      </div>
      <p className="muted small">Der Lernfortschritt wird beim Export nicht mit übertragen.</p>
      {error && <div className="form-error">{error}</div>}
    </Modal>
  );
}
