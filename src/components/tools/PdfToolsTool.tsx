import { useEffect, useRef, useState } from 'react';
import { IconArrowDown, IconArrowUp, IconCards, IconClose, IconDownload, IconFolder, IconPlus, IconRefresh, IconSparkle } from '../Icons';
import { mediaPutMany } from '../../lib/db';
import { deckFileBlob } from '../../lib/deckFiles';
import { openPdf, readFileText } from '../../lib/files';
import { buildPdfFromSpecs, parsePageRange, type PdfPageSpec, type PdfRotation } from '../../lib/pdfTools';
import { addCourseMaterials, useData, type DeckFile } from '../../lib/store';
import { notify } from '../../lib/undo';
import { download } from '../../lib/util';
import { CreateWithAI } from '../CreateWithAI';
import { StartSkillModal } from '../StartSkillModal';

type SourceDoc = {
  docId: string;
  name: string;
  bytes: Uint8Array;
  pageCount: number;
};

type PageItem = PdfPageSpec & {
  uid: string;
  docName: string;
  thumb?: string;
  selected: boolean;
};

export function PdfToolsTool() {
  const data = useData();
  const courses = data.courses.filter((c) => !c.archived);
  const fileRef = useRef<HTMLInputElement>(null);

  const [docs, setDocs] = useState<SourceDoc[]>([]);
  const [pages, setPages] = useState<PageItem[]>([]);
  const [rangeInput, setRangeInput] = useState('');
  const [outName, setOutName] = useState('merkora-bearbeitet.pdf');
  const [targetCourseId, setTargetCourseId] = useState(() => courses[0]?.id ?? '');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [pickSavedId, setPickSavedId] = useState('');
  const [aiDeckFile, setAiDeckFile] = useState<{ file: File; title: string } | null>(null);
  const [skillPayload, setSkillPayload] = useState<{ topic: string; material: string; file?: DeckFile } | null>(null);

  // Collect saved PDFs from courses and decks so users can work directly with Merkora documents
  const savedPdfs = (() => {
    const out: { id: string; label: string; name: string }[] = [];
    for (const c of courses) {
      for (const m of c.materials ?? []) {
        if (m.isFile && (/\.pdf$/i.test(m.name) || m.type === 'application/pdf')) {
          out.push({ id: m.id, label: `${c.name}: ${m.name}`, name: m.name });
        }
      }
    }
    for (const d of data.decks) {
      if (d.archived) continue;
      for (const f of d.files ?? []) {
        if (/\.pdf$/i.test(f.name) || f.type === 'application/pdf') {
          out.push({ id: f.id, label: `${d.name}: ${f.name}`, name: f.name });
        }
      }
    }
    return out;
  })();

  useEffect(() => {
    return () => {
      for (const p of pages) {
        if (p.thumb) URL.revokeObjectURL(p.thumb);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const addPdfBlob = async (name: string, blob: Blob) => {
    setErr('');
    setBusy(true);
    try {
      const ab = await blob.arrayBuffer();
      const bytes = new Uint8Array(ab);
      const docId = `pdf_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      const opened = await openPdf(blob);
      const count = opened.pages;
      const newPages: PageItem[] = [];
      for (let i = 0; i < count; i++) {
        let thumb: string | undefined;
        try {
          const thumbBlob = await opened.render(i + 1, 200);
          thumb = URL.createObjectURL(thumbBlob);
        } catch {
          /* render fallback */
        }
        newPages.push({
          uid: `${docId}_${i}_${Math.random().toString(36).slice(2, 5)}`,
          docId,
          docName: name,
          pageIndex: i,
          rotation: 0,
          thumb,
          selected: true,
        });
      }
      opened.close();
      setDocs((prev) => [...prev, { docId, name, bytes, pageCount: count }]);
      setPages((prev) => [...prev, ...newPages]);
      if (docs.length === 0) {
        setOutName(name.replace(/\.pdf$/i, '') + '-bearbeitet.pdf');
      }
    } catch (e) {
      setErr((e as Error)?.message || 'PDF konnte nicht eingelesen werden.');
    } finally {
      setBusy(false);
    }
  };

  const onFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    for (const f of Array.from(files)) {
      await addPdfBlob(f.name, f);
    }
  };

  const importSavedPdf = async () => {
    const picked = savedPdfs.find((s) => s.id === pickSavedId) ?? savedPdfs[0];
    if (!picked) return;
    const blob = await deckFileBlob(picked.id);
    if (!blob) {
      setErr('Diese Datei ist auf diesem Gerät aktuell nicht im lokalen Speicher.');
      return;
    }
    await addPdfBlob(picked.name, blob);
  };

  const rotatePage = (uid: string) => {
    setPages((prev) =>
      prev.map((p) => (p.uid === uid ? { ...p, rotation: ((p.rotation + 90) % 360) as PdfRotation } : p)),
    );
  };

  const movePage = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= pages.length) return;
    setPages((prev) => {
      const next = [...prev];
      const [item] = next.splice(idx, 1);
      next.splice(target, 0, item);
      return next;
    });
  };

  const removePage = (uid: string) => {
    setPages((prev) => prev.filter((p) => p.uid !== uid));
  };

  const toggleSelect = (uid: string) => {
    setPages((prev) => prev.map((p) => (p.uid === uid ? { ...p, selected: !p.selected } : p)));
  };

  const applyRangeSelection = () => {
    const indices = new Set(parsePageRange(rangeInput, pages.length));
    if (!indices.size) {
      setErr('Ungültiger Seitenbereich (z. B. "1-3, 5").');
      return;
    }
    setErr('');
    setPages((prev) => prev.map((p, idx) => ({ ...p, selected: indices.has(idx) })));
  };

  const buildSelectedBytes = async (): Promise<Uint8Array> => {
    const chosen = pages.filter((p) => p.selected);
    const specs = (chosen.length ? chosen : pages).map((p) => ({
      docId: p.docId,
      pageIndex: p.pageIndex,
      rotation: p.rotation,
    }));
    const srcMap = new Map(docs.map((d) => [d.docId, d.bytes]));
    return buildPdfFromSpecs(srcMap, specs);
  };

  const exportDownload = async () => {
    setErr('');
    setBusy(true);
    try {
      const bytes = await buildSelectedBytes();
      const name = outName.trim().endsWith('.pdf') ? outName.trim() : `${outName.trim() || 'merkora'}.pdf`;
      download(name, new Blob([bytes.slice()], { type: 'application/pdf' }), 'application/pdf');
      notify(`PDF „${name}“ erstellt.`);
    } catch (e) {
      setErr((e as Error)?.message || 'PDF-Export fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  const buildNamedPdfFile = async (): Promise<{ name: string; blob: Blob; file: File; text: string }> => {
    const bytes = await buildSelectedBytes();
    const name = outName.trim().endsWith('.pdf') ? outName.trim() : `${outName.trim() || 'merkora'}.pdf`;
    const blob = new Blob([bytes.slice()], { type: 'application/pdf' });
    const file = new File([blob], name, { type: 'application/pdf' });
    const text = await readFileText(file).catch(() => '');
    return { name, blob, file, text };
  };

  const saveToCourse = async () => {
    if (!targetCourseId) return;
    setErr('');
    setBusy(true);
    try {
      const { name, blob, text } = await buildNamedPdfFile();
      const id = `mat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await mediaPutMany([{ id, rec: { blob, name, type: 'application/pdf' } }]);
      addCourseMaterials(targetCourseId, [
        { id, name, size: blob.size, addedAt: Date.now(), type: 'application/pdf', text, isFile: true },
      ]);
      const courseName = courses.find((c) => c.id === targetCourseId)?.name ?? 'Fach';
      notify(`„${name}“ inkl. Text direkt in ${courseName} gespeichert.`);
    } catch (e) {
      setErr((e as Error)?.message || 'Speichern ins Fach fehlgeschlagen.');
    } finally {
      setBusy(false);
    }
  };

  const createDeckFromSelection = async () => {
    setErr('');
    setBusy(true);
    try {
      const { name, file } = await buildNamedPdfFile();
      setAiDeckFile({ file, title: name.replace(/\.pdf$/i, '') });
    } catch (e) {
      setErr((e as Error)?.message || 'PDF konnte nicht für das Kartendeck vorbereitet werden.');
    } finally {
      setBusy(false);
    }
  };

  const startSkillFromSelection = async () => {
    setErr('');
    setBusy(true);
    try {
      const { name, blob, text } = await buildNamedPdfFile();
      if (!text.trim()) {
        setErr('Aus den gewählten Seiten konnte kein Text extrahiert werden.');
        return;
      }
      const id = `mat_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
      await mediaPutMany([{ id, rec: { blob, name, type: 'application/pdf' } }]);
      const deckFile: DeckFile = { id, name, size: blob.size, addedAt: Date.now(), type: 'application/pdf', text };
      setSkillPayload({ topic: name.replace(/\.pdf$/i, ''), material: text, file: deckFile });
    } catch (e) {
      setErr((e as Error)?.message || 'PDF konnte nicht für den Skill vorbereitet werden.');
    } finally {
      setBusy(false);
    }
  };

  const selectedCount = pages.filter((p) => p.selected).length;

  return (
    <section className="panel pdf-tools">
      <div className="panel-head">
        <div>
          <h2>PDF-Werkzeugkasten (100 % lokal)</h2>
          <p className="muted small">
            PDFs verlustfrei zusammenfügen (Merge), einzelne Seiten extrahieren, drehen oder neu anordnen – direkt auf deinem Gerät.
          </p>
        </div>
        <div className="row-gap">
          <input
            ref={fileRef}
            type="file"
            accept="application/pdf,.pdf"
            multiple
            hidden
            onChange={(e) => {
              void onFiles(e.target.files);
              e.target.value = '';
            }}
          />
          <button type="button" className="btn outline sm" disabled={busy} onClick={() => fileRef.current?.click()}>
            <IconPlus size={14} /> PDF hinzufügen
          </button>
          {pages.length > 0 && (
            <button
              type="button"
              className="btn ghost sm"
              onClick={() => {
                setDocs([]);
                setPages([]);
                setErr('');
              }}
            >
              Zurücksetzen
            </button>
          )}
        </div>
      </div>

      {savedPdfs.length > 0 && (
        <div className="pdf-saved-row">
          <select
            className="input sm grow"
            value={pickSavedId || savedPdfs[0]?.id || ''}
            onChange={(e) => setPickSavedId(e.target.value)}
            aria-label="Gespeichertes Kurs-PDF laden"
          >
            {savedPdfs.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
          <button type="button" className="btn outline sm" disabled={busy} onClick={() => void importSavedPdf()}>
            <IconFolder size={14} /> Aus Kurs laden
          </button>
        </div>
      )}

      {err && <div className="form-error" style={{ marginTop: 8 }}>{err}</div>}
      {busy && <p className="muted small" style={{ marginTop: 8 }}>PDF wird verarbeitet …</p>}

      {pages.length === 0 ? (
        <div
          className="empty-box pdf-drop"
          style={{ marginTop: 12 }}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            void onFiles(e.dataTransfer.files);
          }}
        >
          <p className="muted">Ziehe eine oder mehrere PDF-Dateien hierher oder wähle oben ein vorhandenes Kurs-PDF aus.</p>
          <button type="button" className="btn outline sm" onClick={() => fileRef.current?.click()}>
            PDF auswählen
          </button>
        </div>
      ) : (
        <>
          <div className="pdf-toolbar">
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <input
                className="input sm"
                style={{ width: 170 }}
                placeholder="Seiten z. B. 1-3, 5"
                value={rangeInput}
                onChange={(e) => setRangeInput(e.target.value)}
                aria-label="Seitenbereich auswählen"
              />
              <button type="button" className="btn ghost sm" onClick={applyRangeSelection}>
                Bereich markieren
              </button>
              <button type="button" className="btn ghost sm" onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: true })))}>
                Alle ({pages.length})
              </button>
              <button type="button" className="btn ghost sm" onClick={() => setPages((p) => p.map((x) => ({ ...x, selected: false })))}>
                Keine
              </button>
            </div>
            <small className="muted">{selectedCount} von {pages.length} Seiten zum Export markiert</small>
          </div>

          <div className="pdf-page-grid">
            {pages.map((p, idx) => (
              <div key={p.uid} className={`pdf-page-card${p.selected ? ' sel' : ''}`}>
                <div className="pdf-page-top">
                  <label className="pdf-page-chk">
                    <input type="checkbox" checked={p.selected} onChange={() => toggleSelect(p.uid)} />
                    <span>#{idx + 1}</span>
                  </label>
                  <button type="button" className="icon-btn" title="Aus Liste entfernen" onClick={() => removePage(p.uid)}>
                    <IconClose size={13} />
                  </button>
                </div>
                <div className="pdf-thumb-wrap" onClick={() => toggleSelect(p.uid)}>
                  {p.thumb ? (
                    <img src={p.thumb} alt={`Seite ${p.pageIndex + 1}`} style={{ transform: `rotate(${p.rotation}deg)` }} />
                  ) : (
                    <span>S. {p.pageIndex + 1}</span>
                  )}
                </div>
                <small className="muted pdf-page-src" title={p.docName}>
                  {p.docName} · S.{p.pageIndex + 1}
                </small>
                <div className="pdf-page-acts">
                  <button type="button" className="icon-btn" title="Nach links" disabled={idx === 0} onClick={() => movePage(idx, -1)}>
                    <IconArrowUp size={13} />
                  </button>
                  <button type="button" className="icon-btn" title="90° drehen" onClick={() => rotatePage(p.uid)}>
                    <IconRefresh size={13} />
                  </button>
                  <button type="button" className="icon-btn" title="Nach rechts" disabled={idx === pages.length - 1} onClick={() => movePage(idx, 1)}>
                    <IconArrowDown size={13} />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pdf-export-bar">
            <input className="input sm grow" value={outName} onChange={(e) => setOutName(e.target.value)} aria-label="Ausgabe-Dateiname" />
            <button type="button" className="btn outline sm" disabled={busy} onClick={() => void exportDownload()}>
              <IconDownload size={14} /> Neues PDF herunterladen
            </button>
            {courses.length > 0 && (
              <div className="row-gap">
                <select className="input sm" value={targetCourseId} onChange={(e) => setTargetCourseId(e.target.value)} aria-label="Ziel-Fach">
                  {courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
                <button type="button" className="btn outline sm" disabled={busy} onClick={() => void saveToCourse()}>
                  <IconFolder size={14} /> In Fach speichern
                </button>
              </div>
            )}
            <button type="button" className="btn primary sm" disabled={busy} onClick={() => void createDeckFromSelection()}>
              <IconCards size={14} /> Kartendeck erstellen
            </button>
            <button type="button" className="btn outline sm" disabled={busy} onClick={() => void startSkillFromSelection()}>
              <IconSparkle size={14} /> Skill starten
            </button>
          </div>
        </>
      )}

      {aiDeckFile && (
        <CreateWithAI
          courseId={targetCourseId || undefined}
          initialFile={aiDeckFile.file}
          initialTitle={aiDeckFile.title}
          onClose={() => setAiDeckFile(null)}
        />
      )}
      {skillPayload && (
        <StartSkillModal
          initialTopic={skillPayload.topic}
          material={skillPayload.material}
          files={skillPayload.file ? [skillPayload.file] : []}
          courseId={targetCourseId || undefined}
          onClose={() => setSkillPayload(null)}
        />
      )}
    </section>
  );
}
