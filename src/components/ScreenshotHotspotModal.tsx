import { useEffect, useRef, useState } from 'react';
import { complete, hasKey } from '../lib/ai';
import { mediaUrl } from '../lib/db';
import { newId, type ScreenshotRegion, type Skill, type SkillScreenshotTour } from '../lib/skills';
import { addCards, addCourse, addDeck, addWorkspace, getState, updateSkill } from '../lib/store';
import { notify } from '../lib/undo';
import { IconCards, IconCheck, IconClose, IconCopy, IconEdit, IconPlay, IconSparkle, IconTrash, IconUpload } from './Icons';
import { Modal } from './Modal';
import { storeImage } from './RichField';

type Props = {
  skill: Skill;
  tour?: SkillScreenshotTour;
  initialMode?: 'edit' | 'play';
  onClose: () => void;
};

const clampPct = (v: number, min = 0, max = 100) => Math.max(min, Math.min(max, Math.round(v * 10) / 10));

async function blobUrlToJpegDataUrl(url: string, maxDim = 1280): Promise<string> {
  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = () => rej(new Error('Bild konnte nicht gelesen werden'));
    img.src = url;
  });
  const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 1, img.naturalHeight || 1));
  const w = Math.max(1, Math.round((img.naturalWidth || 800) * scale));
  const h = Math.max(1, Math.round((img.naturalHeight || 600) * scale));
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) throw new Error('Canvas nicht verfügbar');
  ctx.drawImage(img, 0, 0, w, h);
  return c.toDataURL('image/jpeg', 0.84);
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!));
}

export function ScreenshotHotspotModal({ skill, tour, initialMode = 'edit', onClose }: Props) {
  const [mode, setMode] = useState<'edit' | 'tour' | 'quiz'>(
    initialMode === 'play' && tour && tour.regions.length > 0 ? 'tour' : 'edit',
  );
  const [title, setTitle] = useState(tour?.title || `${skill.title} – Screenshot`);
  const [appName, setAppName] = useState(tour?.app || '');
  const [mediaId, setMediaId] = useState(tour?.mediaId || '');
  const [imgUrl, setImgUrl] = useState('');
  const [regions, setRegions] = useState<ScreenshotRegion[]>(() => tour?.regions.map((r) => ({ ...r })) ?? []);
  const [selectedId, setSelectedId] = useState<string | null>(tour?.regions[0]?.id ?? null);
  const [draft, setDraft] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [busy, setBusy] = useState(false);
  const [aiBusy, setAiBusy] = useState(false);
  const [err, setErr] = useState('');

  // Tour & Quiz state
  const [tourIdx, setTourIdx] = useState(0);
  const [quizOrder, setQuizOrder] = useState<string[]>([]);
  const [quizPos, setQuizPos] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizResult, setQuizResult] = useState<'ok' | 'miss' | null>(null);
  const [clickedHintId, setClickedHintId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const startRef = useRef<{ x: number; y: number } | null>(null);
  const draftRef = useRef<{ x: number; y: number; w: number; h: number } | null>(null);

  useEffect(() => {
    let active = true;
    if (!tour?.mediaId) return;
    void mediaUrl(tour.mediaId).then((url) => {
      if (active && url) setImgUrl(url);
    });
    return () => {
      active = false;
    };
  }, [tour?.mediaId]);

  const handleImageFile = async (f?: File | null) => {
    if (!f || !f.type.startsWith('image/')) return;
    setBusy(true);
    setErr('');
    try {
      const stored = await storeImage(f);
      setMediaId(stored.id);
      setImgUrl(stored.url);
    } catch (e) {
      setErr((e as Error).message || 'Bild konnte nicht gespeichert werden.');
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => {
    if (mode !== 'edit') return;
    const onPaste = (e: ClipboardEvent) => {
      if (mediaId) return;
      const f = Array.from(e.clipboardData?.files ?? []).find((x) => x.type.startsWith('image/'));
      if (f) {
        e.preventDefault();
        void handleImageFile(f);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [mode, mediaId]);

  const posPct = (e: React.PointerEvent) => {
    const b = stageRef.current!.getBoundingClientRect();
    return {
      x: clampPct(((e.clientX - b.left) / Math.max(1, b.width)) * 100),
      y: clampPct(((e.clientY - b.top) / Math.max(1, b.height)) * 100),
    };
  };

  const onStageDown = (e: React.PointerEvent) => {
    if (mode !== 'edit' || !imgUrl) return;
    if ((e.target as HTMLElement).closest('.ss-hotspot-box') || (e.target as HTMLElement).closest('.ss-hotspot-del')) return;
    try {
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    } catch {
      /* ignore */
    }
    startRef.current = posPct(e);
    const d = { ...startRef.current, w: 0, h: 0 };
    draftRef.current = d;
    setDraft(d);
  };

  const onStageMove = (e: React.PointerEvent) => {
    if (!startRef.current) return;
    const p = posPct(e);
    const s = startRef.current;
    const d = {
      x: clampPct(Math.min(s.x, p.x)),
      y: clampPct(Math.min(s.y, p.y)),
      w: clampPct(Math.abs(p.x - s.x)),
      h: clampPct(Math.abs(p.y - s.y)),
    };
    draftRef.current = d;
    setDraft(d);
  };

  const onStageUp = () => {
    const d = draftRef.current;
    if (d && d.w >= 2.5 && d.h >= 2.5) {
      const id = newId();
      const created: ScreenshotRegion = {
        id,
        label: `Bereich ${regions.length + 1}`,
        x: d.x,
        y: d.y,
        w: d.w,
        h: d.h,
      };
      setRegions((prev) => [...prev, created]);
      setSelectedId(id);
    }
    startRef.current = null;
    draftRef.current = null;
    setDraft(null);
  };

  const updateSelected = (patch: Partial<ScreenshotRegion>) => {
    if (!selectedId) return;
    setRegions((prev) => prev.map((r) => (r.id === selectedId ? { ...r, ...patch } : r)));
  };

  const removeRegion = (id: string) => {
    setRegions((prev) => {
      const next = prev.filter((r) => r.id !== id);
      if (selectedId === id) setSelectedId(next[0]?.id ?? null);
      return next;
    });
  };

  const detectWithAi = async () => {
    if (!imgUrl || !hasKey('gen')) return;
    setAiBusy(true);
    setErr('');
    try {
      const dataUrl = await blobUrlToJpegDataUrl(imgUrl, 1280);
      const raw = await complete(
        [
          {
            role: 'user',
            content:
              'Analysiere diesen Screenshot für interaktive UI-Hotspots. Antworte nur mit reinem JSON: {"app":"Programm", "title":"Ansicht", "regions":[{"label":"Name", "shortcut":"optionales Kürzel", "note":"kurze Erklärung", "x":0, "y":0, "w":25, "h":20}]}. Alle Koordinaten in Prozent (0..100).',
            images: [dataUrl],
          },
        ],
        { purpose: 'gen', json: true, maxTokens: 2200 },
      );
      const parsed = JSON.parse(raw.replace(/^```json\s*|\s*```$/g, '').trim()) as {
        app?: string;
        title?: string;
        regions?: { label?: string; shortcut?: string; note?: string; x?: number; y?: number; w?: number; h?: number }[];
      };
      const next = (parsed.regions ?? [])
        .map((r, i) => {
          const x = clampPct(Number(r.x ?? 5), 0, 94);
          const y = clampPct(Number(r.y ?? 5), 0, 94);
          const w = clampPct(Number(r.w ?? 20), 4, 100 - x);
          const h = clampPct(Number(r.h ?? 15), 4, 100 - y);
          return {
            id: newId(),
            label: String(r.label || `Bereich ${i + 1}`).trim().slice(0, 80),
            ...(r.shortcut ? { shortcut: String(r.shortcut).trim().slice(0, 40) } : {}),
            ...(r.note ? { note: String(r.note).trim().slice(0, 220) } : {}),
            x,
            y,
            w,
            h,
          } satisfies ScreenshotRegion;
        })
        .slice(0, 12);
      if (!next.length) {
        setErr('Keine eindeutigen Bereiche erkannt – ziehe einfach Kästchen direkt per Maus auf dem Bild.');
        return;
      }
      if (parsed.app && !appName.trim()) setAppName(parsed.app.slice(0, 60));
      if (parsed.title && title.endsWith('Screenshot')) setTitle(parsed.title.slice(0, 80));
      setRegions(next);
      setSelectedId(next[0].id);
      notify(`${next.length} UI-Bereiche erkannt – prüfe und feinjustiere die Kästchen bei Bedarf.`);
    } catch (e) {
      setErr((e as Error).message || 'KI-Erkennung fehlgeschlagen.');
    } finally {
      setAiBusy(false);
    }
  };

  const saveTour = (): SkillScreenshotTour | null => {
    if (!mediaId || !regions.length) return null;
    const saved: SkillScreenshotTour = {
      id: tour?.id ?? newId(),
      title: title.trim() || `${skill.title} – Screenshot`,
      ...(appName.trim() ? { app: appName.trim() } : {}),
      mediaId,
      regions: regions.map((r) => ({ ...r, label: r.label.trim() || 'UI-Bereich' })),
      createdAt: tour?.createdAt ?? Date.now(),
    };
    updateSkill(skill.id, (s) => {
      const prev = s.uiHotspots ?? [];
      const exists = prev.some((t) => t.id === saved.id);
      return {
        uiHotspots: exists ? prev.map((t) => (t.id === saved.id ? saved : t)) : [...prev, saved],
      };
    });
    notify(`Screenshot-Hotspots „${saved.title}“ gespeichert`);
    return saved;
  };

  const startQuiz = () => {
    if (!regions.length) return;
    const ids = regions.map((r) => r.id).sort(() => Math.random() - 0.5);
    setQuizOrder(ids);
    setQuizPos(0);
    setQuizScore(0);
    setQuizResult(null);
    setClickedHintId(null);
    setMode('quiz');
  };

  const handleQuizClick = (e: React.MouseEvent) => {
    if (mode !== 'quiz' || !stageRef.current || quizResult) return;
    const targetId = quizOrder[quizPos];
    const target = regions.find((r) => r.id === targetId);
    if (!target) return;
    const b = stageRef.current.getBoundingClientRect();
    const px = ((e.clientX - b.left) / Math.max(1, b.width)) * 100;
    const py = ((e.clientY - b.top) / Math.max(1, b.height)) * 100;
    const hit = px >= target.x && px <= target.x + target.w && py >= target.y && py <= target.y + target.h;
    if (hit) {
      setQuizResult('ok');
      setQuizScore((s) => s + 1);
      setClickedHintId(target.id);
    } else {
      const other = regions.find((r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h);
      setQuizResult('miss');
      setClickedHintId(other?.id ?? null);
    }
  };

  const exportToCards = () => {
    if (!mediaId || !regions.length) return;
    const d = getState().data;
    const deckName = `${skill.title} – Karten`;
    let deck = d.decks.find((x) => x.name === deckName);
    if (!deck) {
      let course =
        (skill.courseId ? d.courses.find((c) => c.id === skill.courseId) : undefined) ??
        d.courses.find((c) => c.name === 'Skills') ??
        d.courses[0];
      if (!course) course = addCourse((d.workspaces[0] ?? addWorkspace('Erster Workspace')).id, 'Skills');
      deck = addDeck(course.id, deckName);
    }
    const existing = new Set(deck.cards.map((c) => c.front));
    const cards = regions
      .map((rg, idx) => {
        const heading = appName.trim() || title.trim();
        const front = `<p><strong>${escapeHtml(heading)}:</strong> Wo findest du <em>${escapeHtml(rg.label)}</em>?</p><p><img data-media="${mediaId}" alt="${escapeHtml(heading)}" /></p>`;
        const back = `<p><strong>${idx + 1}. ${escapeHtml(rg.label)}</strong>${rg.shortcut ? ` · <code>${escapeHtml(rg.shortcut)}</code>` : ''}</p>${rg.note ? `<p>${escapeHtml(rg.note)}</p>` : ''}<p class="muted small">Position: ${Math.round(rg.x)}% von links, ${Math.round(rg.y)}% von oben</p>`;
        return { front, back, html: true, tags: ['screenshot-hotspot'] };
      })
      .filter((c) => !existing.has(c.front));
    if (!cards.length) {
      notify(`Alle Hotspot-Karten sind schon in „${deck.name}“`);
      return;
    }
    addCards(deck.id, cards);
    notify(`${cards.length} Hotspot-Karten in „${deck.name}“ gespeichert`);
  };

  const copyShortcut = (rg: ScreenshotRegion) => {
    if (!rg.shortcut) return;
    try {
      void navigator.clipboard?.writeText(rg.shortcut);
      setCopiedId(rg.id);
      setTimeout(() => setCopiedId((cur) => (cur === rg.id ? null : cur)), 1300);
    } catch {
      /* ignore */
    }
  };

  const selected = regions.find((r) => r.id === selectedId) ?? null;
  const activeTourRegion = regions[Math.min(tourIdx, Math.max(0, regions.length - 1))];
  const quizTarget = regions.find((r) => r.id === quizOrder[quizPos]);
  const quizDone = mode === 'quiz' && quizPos >= quizOrder.length;

  const footer =
    mode === 'edit' ? (
      <>
        <button type="button" className="btn ghost" onClick={onClose}>
          Abbrechen
        </button>
        {regions.length > 0 && (
          <button
            type="button"
            className="btn outline"
            onClick={() => {
              if (saveTour()) {
                setTourIdx(0);
                setMode('tour');
              }
            }}
          >
            <IconPlay size={14} /> Speichern & Rundgang
          </button>
        )}
        <button
          type="button"
          className="btn primary"
          disabled={!mediaId || !regions.length}
          onClick={() => {
            if (saveTour()) onClose();
          }}
        >
          <IconCheck size={14} /> Speichern ({regions.length})
        </button>
      </>
    ) : (
      <>
        <button type="button" className="btn outline sm" onClick={exportToCards} disabled={!regions.length}>
          <IconCards size={14} /> Als Karteikarten speichern
        </button>
        <button type="button" className="btn ghost" onClick={onClose}>
          Schließen
        </button>
      </>
    );

  return (
    <Modal wide title={title || 'Screenshot-Hotspots'} onClose={onClose} footer={footer}>
      <div className="ss-hotspot-modal">
        {mediaId && regions.length > 0 && (
          <div className="ss-hotspot-tabs" role="tablist" aria-label="Screenshot-Modus">
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'tour'}
              className={`btn sm ${mode === 'tour' ? 'primary' : 'outline'}`}
              onClick={() => {
                setTourIdx(0);
                setMode('tour');
              }}
            >
              <IconPlay size={13} /> Rundgang
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'quiz'}
              className={`btn sm ${mode === 'quiz' ? 'primary' : 'outline'}`}
              onClick={startQuiz}
            >
              Klick-Quiz
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={mode === 'edit'}
              className={`btn sm ${mode === 'edit' ? 'primary' : 'outline'}`}
              onClick={() => setMode('edit')}
            >
              <IconEdit size={13} /> Bearbeiten
            </button>
          </div>
        )}

        {err && <p className="err small">{err}</p>}

        {!imgUrl ? (
          <div
            className="dropzone ss-hotspot-drop"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              void handleImageFile(e.dataTransfer.files[0]);
            }}
          >
            <IconUpload size={22} />
            <strong>Eigenen App-Screenshot hochladen oder mit Strg+V einfügen</strong>
            <small className="muted">
              Danach ziehst du Kästchen auf echte Panels, Menüs und Toolbars – ideal für Photoshop, Blender, Figma, Excel oder Uni-Software.
            </small>
            <label className="btn primary sm" style={{ marginTop: 8 }}>
              <IconUpload size={14} /> {busy ? 'Lädt …' : 'Bild wählen'}
              <input type="file" accept="image/*" hidden onChange={(e) => void handleImageFile(e.target.files?.[0])} />
            </label>
          </div>
        ) : (
          <>
            {mode === 'edit' && (
              <div className="form-grid">
                <div>
                  <label className="field-label" htmlFor="ss-hs-title">Titel des Screenshots</label>
                  <input
                    id="ss-hs-title"
                    className="input sm"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="z. B. Blender Shading-Workspace"
                  />
                </div>
                <div>
                  <label className="field-label" htmlFor="ss-hs-app">Programm / App (optional)</label>
                  <input
                    id="ss-hs-app"
                    className="input sm"
                    value={appName}
                    onChange={(e) => setAppName(e.target.value)}
                    placeholder="z. B. Blender 4.2, Figma, SPSS"
                  />
                </div>
              </div>
            )}

            {mode === 'edit' && (
              <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                <small className="muted">
                  Ziehe mit der Maus ein Rechteck über jeden wichtigen Bereich. Klicke ein Kästchen an, um Titel & Kürzel zu bearbeiten.
                </small>
                <div className="row-gap">
                  {hasKey('gen') && (
                    <button type="button" className="btn outline sm" onClick={() => void detectWithAi()} disabled={aiBusy}>
                      <IconSparkle size={14} /> {aiBusy ? 'KI erkennt …' : 'Bereiche per KI erkennen'}
                    </button>
                  )}
                  <label className="btn ghost sm">
                    <IconUpload size={14} /> Anderes Bild
                    <input type="file" accept="image/*" hidden onChange={(e) => void handleImageFile(e.target.files?.[0])} />
                  </label>
                </div>
              </div>
            )}

            {mode === 'tour' && activeTourRegion && (
              <div className="ss-hotspot-callout">
                <div className="row-between" style={{ gap: 8 }}>
                  <div>
                    <small className="muted">Bereich {tourIdx + 1} von {regions.length}</small>
                    <strong>{activeTourRegion.label}</strong>
                  </div>
                  <div className="row-gap">
                    {activeTourRegion.shortcut && (
                      <button type="button" className="btn outline sm" onClick={() => copyShortcut(activeTourRegion)}>
                        <IconCopy size={12} /> {copiedId === activeTourRegion.id ? 'Kopiert!' : activeTourRegion.shortcut}
                      </button>
                    )}
                    <button type="button" className="btn ghost sm" disabled={tourIdx <= 0} onClick={() => setTourIdx((i) => Math.max(0, i - 1))}>
                      Zurück
                    </button>
                    <button
                      type="button"
                      className="btn primary sm"
                      onClick={() => setTourIdx((i) => (i + 1 >= regions.length ? 0 : i + 1))}
                    >
                      {tourIdx + 1 >= regions.length ? 'Von vorn' : 'Weiter'}
                    </button>
                  </div>
                </div>
                {activeTourRegion.note && <p className="small muted" style={{ margin: '6px 0 0' }}>{activeTourRegion.note}</p>}
              </div>
            )}

            {mode === 'quiz' && (
              <div className="ss-hotspot-callout">
                {quizDone ? (
                  <div className="row-between">
                    <div>
                      <strong>Klick-Quiz geschafft: {quizScore} von {quizOrder.length} Treffern!</strong>
                      <p className="small muted" style={{ margin: '4px 0 0' }}>Jeder richtige Klick festigt dein Muskel- und Orientierungsgedächtnis.</p>
                    </div>
                    <button type="button" className="btn primary sm" onClick={startQuiz}>
                      Nochmal spielen
                    </button>
                  </div>
                ) : quizTarget ? (
                  <div className="row-between" style={{ gap: 8, flexWrap: 'wrap' }}>
                    <div>
                      <small className="muted">Aufgabe {quizPos + 1} / {quizOrder.length} · Punkte: {quizScore}</small>
                      <div><strong>Klicke im Screenshot auf:</strong> {quizTarget.label}</div>
                      {quizTarget.note && !quizResult && <small className="muted">Tipp: {quizTarget.note}</small>}
                      {quizResult === 'ok' && <div className="ok small">Treffer! Genau das ist „{quizTarget.label}“.</div>}
                      {quizResult === 'miss' && (
                        <div className="err small">
                          Daneben – markiert in Cyan ist das gesuchte Ziel „{quizTarget.label}“.
                        </div>
                      )}
                    </div>
                    {quizResult && (
                      <button
                        type="button"
                        className="btn primary sm"
                        onClick={() => {
                          setQuizPos((p) => p + 1);
                          setQuizResult(null);
                          setClickedHintId(null);
                        }}
                      >
                        Nächster Bereich
                      </button>
                    )}
                  </div>
                ) : null}
              </div>
            )}

            <div
              ref={stageRef}
              className={`ss-hotspot-stage ${mode}`}
              onPointerDown={onStageDown}
              onPointerMove={onStageMove}
              onPointerUp={onStageUp}
              onClick={handleQuizClick}
            >
              <img src={imgUrl} alt={title} draggable={false} />
              {regions.map((rg, idx) => {
                const isSelected =
                  (mode === 'edit' && rg.id === selectedId) ||
                  (mode === 'tour' && rg.id === activeTourRegion?.id) ||
                  (mode === 'quiz' && quizResult !== null && rg.id === quizTarget?.id);
                const isWrongClicked = mode === 'quiz' && quizResult === 'miss' && rg.id === clickedHintId && rg.id !== quizTarget?.id;
                const hiddenInQuiz = mode === 'quiz' && quizResult === null;
                return (
                  <div
                    key={rg.id}
                    className={`ss-hotspot-box${isSelected ? ' on' : ''}${isWrongClicked ? ' wrong' : ''}${hiddenInQuiz ? ' quiz-hidden' : ''}`}
                    style={{ left: `${rg.x}%`, top: `${rg.y}%`, width: `${rg.w}%`, height: `${rg.h}%` }}
                    onClick={(ev) => {
                      if (mode === 'quiz') return;
                      ev.stopPropagation();
                      if (mode === 'edit') setSelectedId(rg.id);
                      if (mode === 'tour') setTourIdx(idx);
                    }}
                  >
                    {!hiddenInQuiz && (
                      <span className="ss-hotspot-badge">
                        {idx + 1}. {rg.label}
                      </span>
                    )}
                    {mode === 'edit' && (
                      <button
                        type="button"
                        className="ss-hotspot-del"
                        aria-label={`${rg.label} löschen`}
                        onClick={(ev) => {
                          ev.stopPropagation();
                          removeRegion(rg.id);
                        }}
                      >
                        <IconTrash size={11} />
                      </button>
                    )}
                  </div>
                );
              })}
              {draft && draft.w >= 1 && draft.h >= 1 && (
                <div
                  className="ss-hotspot-box draft"
                  style={{ left: `${draft.x}%`, top: `${draft.y}%`, width: `${draft.w}%`, height: `${draft.h}%` }}
                />
              )}
            </div>

            {mode === 'edit' && selected && (
              <div className="ss-hotspot-editor">
                <div className="row-between" style={{ gap: 8 }}>
                  <strong>Ausgewählter Bereich</strong>
                  <button type="button" className="btn ghost sm" onClick={() => removeRegion(selected.id)}>
                    <IconClose size={12} /> Bereich entfernen
                  </button>
                </div>
                <div className="form-grid">
                  <div>
                    <label className="field-label" htmlFor="ss-rg-label">Name / UI-Element</label>
                    <input
                      id="ss-rg-label"
                      className="input sm"
                      value={selected.label}
                      onChange={(e) => updateSelected({ label: e.target.value })}
                      placeholder="z. B. Explorer, Layers-Panel, Console"
                    />
                  </div>
                  <div>
                    <label className="field-label" htmlFor="ss-rg-shortcut">Tastenkürzel (optional)</label>
                    <input
                      id="ss-rg-shortcut"
                      className="input sm"
                      value={selected.shortcut ?? ''}
                      onChange={(e) => updateSelected({ shortcut: e.target.value })}
                      placeholder="z. B. Strg+Shift+E"
                    />
                  </div>
                </div>
                <div>
                  <label className="field-label" htmlFor="ss-rg-note">Funktion / Merksatz (optional)</label>
                  <input
                    id="ss-rg-note"
                    className="input sm"
                    value={selected.note ?? ''}
                    onChange={(e) => updateSelected({ note: e.target.value })}
                    placeholder="Wofür nutzt man diesen Bereich?"
                  />
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </Modal>
  );
}
