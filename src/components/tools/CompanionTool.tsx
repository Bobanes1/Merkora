import { useEffect, useMemo, useRef, useState, type ClipboardEvent } from 'react';
import { aiConfig, complete, hasKey, imagesRejected, LANG_RULE, supportsImages } from '../../lib/ai';
import {
  addCompanionStep,
  removeCompanionStep,
  resetCompanionSteps,
  setCompanionApp,
  toggleCompanionStep,
  useCompanionSession,
} from '../../lib/companion';
import { inTauri, isAndroid, launchLocalApp, listInstalledApps, type InstalledApp } from '../../lib/desktop';
import { ocrImageBlob } from '../../lib/ocr';
import { speak, stopSpeaking, useCanSpeak } from '../../lib/speech';
import { IconCheck, IconClose, IconPlay, IconPlus, IconRefresh, IconSearch, IconSparkle, IconSpeaker, IconStop, IconUpload } from '../Icons';
import { Markdown } from '../Markdown';

function fileToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(typeof reader.result === 'string' ? reader.result : '');
    reader.onerror = () => reject(new Error('Bild konnte nicht gelesen werden.'));
    reader.readAsDataURL(blob);
  });
}

/**
 * Side-by-side Live Companion inside an optional Always-on-Top window:
 * launches the real target program, guides step-by-step, surfaces shortcuts,
 * and offers Pip screenshot help when stuck in external software.
 */
export function CompanionTool() {
  const session = useCompanionSession();
  const isDesktopWin = inTauri && !isAndroid;
  const canSpeak = useCanSpeak();
  const [speakingIdx, setSpeakingIdx] = useState<number | null>(null);
  const [newStepText, setNewStepText] = useState('');

  const [apps, setApps] = useState<InstalledApp[]>([]);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [appQuery, setAppQuery] = useState('');
  const [launchError, setLaunchError] = useState('');
  const [copiedKey, setCopiedKey] = useState('');
  const [shortcutsOpen, setShortcutsOpen] = useState(true);

  const [helpOpen, setHelpOpen] = useState(false);
  const [question, setQuestion] = useState('');
  const [shotBlob, setShotBlob] = useState<Blob | null>(null);
  const [shotUrl, setShotUrl] = useState('');
  const [busy, setBusy] = useState(false);
  const [reply, setReply] = useState('');
  const [helpErr, setHelpErr] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isDesktopWin) return;
    void listInstalledApps().then(setApps);
  }, [isDesktopWin]);

  useEffect(() => {
    return () => {
      stopSpeaking();
      if (shotUrl && shotUrl.startsWith('blob:')) URL.revokeObjectURL(shotUrl);
    };
  }, [shotUrl]);

  const suggestedApp = useMemo(() => {
    if (!apps.length || !session) return undefined;
    const words = `${session.appName ?? ''} ${session.skillTitle} ${session.title}`
      .toLowerCase()
      .split(/[\s/&:,-]+/)
      .filter((w) => w.length >= 3);
    return apps.find((a) => {
      const n = a.name.toLowerCase();
      return words.some((w) => n.includes(w));
    });
  }, [apps, session]);

  const filteredApps = useMemo(() => {
    const q = appQuery.trim().toLowerCase();
    const list = q ? apps.filter((a) => a.name.toLowerCase().includes(q)) : apps;
    return list.slice(0, 14);
  }, [apps, appQuery]);

  if (!session) {
    return (
      <div className="companion-tool companion-empty">
        <IconSparkle size={22} className="muted" />
        <b>Live-Begleiter</b>
        <p className="muted small">
          Starte in einem Skill (bei einer Lektion oder einem Mini-Projekt) auf <b>„Live-Begleiter“</b>,
          um hier Schritt für Schritt neben deinem echten Programm geführt zu werden.
        </p>
      </div>
    );
  }

  const doneCount = session.steps.filter((s) => s.done).length;
  const totalCount = session.steps.length;
  const pct = totalCount ? Math.round((doneCount / totalCount) * 100) : 0;
  const nextUndoneIdx = session.steps.findIndex((s) => !s.done);
  const effectiveTarget = session.appTarget || suggestedApp?.path;
  const effectiveAppName = session.appName || suggestedApp?.name || 'Programm';

  const launch = async (target: string, name?: string) => {
    setLaunchError('');
    try {
      if (name) setCompanionApp(name, target);
      await launchLocalApp(target);
      setPickerOpen(false);
    } catch (e) {
      setLaunchError((e as Error).message);
    }
  };

  const attachBlob = (blob: Blob) => {
    if (shotUrl && shotUrl.startsWith('blob:')) URL.revokeObjectURL(shotUrl);
    setShotBlob(blob);
    setShotUrl(URL.createObjectURL(blob));
    setHelpErr('');
  };

  const onPaste = (e: ClipboardEvent<HTMLElement>) => {
    const items = [...(e.clipboardData?.items ?? [])];
    const imgItem = items.find((it) => it.type.startsWith('image/'));
    if (!imgItem) return;
    const file = imgItem.getAsFile();
    if (file) {
      e.preventDefault();
      attachBlob(file);
      setHelpOpen(true);
    }
  };

  const copyShortcut = (text: string) => {
    try {
      void navigator.clipboard?.writeText(text);
      setCopiedKey(text);
      setTimeout(() => setCopiedKey(''), 1400);
    } catch {
      /* ignore clipboard error */
    }
  };

  const askPip = async () => {
    if (!hasKey()) {
      setHelpErr('Bitte hinterlege zuerst einen KI-Anbieter in den Einstellungen.');
      return;
    }
    if (!question.trim() && !shotBlob) return;
    setBusy(true);
    setHelpErr('');
    setReply('');
    try {
      const curStepText = nextUndoneIdx >= 0 ? session.steps[nextUndoneIdx].text : 'Abschluss / Kontrolle';
      const system = `Du bist Pip als Live-Begleiter direkt neben dem echten Programm. Antworte kurz, konkret und handlungsorientiert (max. 5 Sätze oder 3 knappe Klick-Schritte). ${LANG_RULE}
Skill: ${session.skillTitle}
Aufgabe: ${session.title}
Aktueller Schritt: ${curStepText}`;
      const baseText = question.trim() || 'Ich hänge bei diesem Schritt im Programm fest – was muss ich hier genau als Nächstes tun?';
      const cfg = aiConfig('chat');

      if (shotBlob && supportsImages(cfg)) {
        const dataUrl = await fileToDataUrl(shotBlob);
        try {
          const out = await complete([{ role: 'user', content: baseText, images: [dataUrl] }], {
            system,
            maxTokens: 900,
            purpose: 'chat',
          });
          setReply(out);
          return;
        } catch (err) {
          if (!imagesRejected(err)) throw err;
        }
      }

      let ocrText = '';
      if (shotBlob) {
        try {
          const res = await ocrImageBlob(shotBlob);
          ocrText = res.text.trim();
        } catch {
          ocrText = '';
        }
      }
      const fallbackMsg = ocrText
        ? `${baseText}\n\n[Erkannter Text im Screenshot]:\n${ocrText.slice(0, 2000)}`
        : shotBlob
          ? `${baseText}\n\n(Hinweis: Aktives KI-Modell liest keine Bilder und Screenshot enthielt keinen klaren Text.)`
          : baseText;
      const out = await complete([{ role: 'user', content: fallbackMsg }], {
        system,
        maxTokens: 900,
        purpose: 'chat',
      });
      setReply(out);
    } catch (e) {
      setHelpErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const toggleSpeakStep = (idx: number, text: string) => {
    if (!canSpeak) return;
    if (speakingIdx === idx) {
      stopSpeaking();
      setSpeakingIdx(null);
      return;
    }
    setSpeakingIdx(idx);
    speak(text, () => setSpeakingIdx((cur) => (cur === idx ? null : cur)));
  };

  const submitNewStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStepText.trim()) return;
    addCompanionStep(newStepText);
    setNewStepText('');
  };

  return (
    <div className="companion-tool" onPaste={onPaste}>
      <div className="companion-head">
        <div className="row-between" style={{ gap: 8 }}>
          <span className="badge">{session.skillTitle}</span>
          <div className="row-gap" style={{ gap: 4 }}>
            <small className="muted">
              {doneCount}/{totalCount}
            </small>
            {canSpeak && nextUndoneIdx >= 0 && (
              <button
                type="button"
                className={`btn ghost sm${speakingIdx === nextUndoneIdx ? ' active' : ''}`}
                onClick={() => toggleSpeakStep(nextUndoneIdx, session.steps[nextUndoneIdx].text)}
                title="Aktuellen Schritt vorlesen"
              >
                {speakingIdx === nextUndoneIdx ? <IconStop size={12} /> : <IconSpeaker size={12} />}
                <span>{speakingIdx === nextUndoneIdx ? 'Stopp' : 'Vorlesen'}</span>
              </button>
            )}
            <button
              type="button"
              className="btn ghost sm"
              onClick={resetCompanionSteps}
              title="Alle Schritte zurücksetzen"
              aria-label="Alle Schritte zurücksetzen"
            >
              <IconRefresh size={12} />
            </button>
          </div>
        </div>
        <h3 className="companion-title">{session.title}</h3>
        {session.brief && <p className="muted small companion-brief">{session.brief}</p>}
        <div className="companion-bar-track" aria-label={`Fortschritt ${pct}%`}>
          <div className="companion-bar-fill" style={{ width: `${pct}%` }} />
        </div>
      </div>

      <div className="companion-app-bar">
        {isDesktopWin ? (
          <>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              {effectiveTarget && (
                <button
                  type="button"
                  className="btn primary sm"
                  onClick={() => void launch(effectiveTarget, effectiveAppName)}
                >
                  <IconPlay size={13} /> {effectiveAppName} starten
                </button>
              )}
              <button
                type="button"
                className="btn outline sm"
                onClick={() => setPickerOpen((v) => !v)}
              >
                <IconSearch size={13} /> {effectiveTarget ? 'Anderes Programm' : 'Programm wählen'}
              </button>
            </div>
            {pickerOpen && (
              <div className="companion-app-picker">
                <input
                  type="search"
                  className="input sm"
                  value={appQuery}
                  onChange={(e) => setAppQuery(e.target.value)}
                  placeholder="Programm auf PC suchen …"
                />
                <div className="companion-app-list">
                  {filteredApps.length === 0 ? (
                    <small className="muted">Keine passenden Apps gefunden.</small>
                  ) : (
                    filteredApps.map((a) => (
                      <button
                        key={a.path}
                        type="button"
                        className="companion-app-opt"
                        onClick={() => void launch(a.path, a.name)}
                      >
                        {a.name}
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
            {launchError && <small className="err-msg">{launchError}</small>}
          </>
        ) : (
          <small className="muted">
            Tipp: In der Merkora Desktop-App kannst du hier direkt dein Zielprogramm starten und das Fenster oben anheften.
          </small>
        )}
      </div>

      <div className="companion-steps">
        {session.steps.map((st, idx) => {
          const isCurrent = idx === nextUndoneIdx;
          const isSpoken = speakingIdx === idx;
          return (
            <div key={idx} className={`companion-step-row${st.done ? ' done' : ''}${isCurrent ? ' current' : ''}`}>
              <button
                type="button"
                className={`companion-step${st.done ? ' done' : ''}${isCurrent ? ' current' : ''}`}
                onClick={() => toggleCompanionStep(idx)}
              >
                <span className="companion-check">
                  {st.done ? <IconCheck size={12} /> : <b>{idx + 1}</b>}
                </span>
                <span className="companion-step-text">{st.text}</span>
              </button>
              <div className="companion-step-acts">
                {canSpeak && (
                  <button
                    type="button"
                    className={`icon-btn sm${isSpoken ? ' active' : ''}`}
                    aria-label={isSpoken ? 'Vorlesen stoppen' : `Schritt ${idx + 1} vorlesen`}
                    title={isSpoken ? 'Stopp' : 'Vorlesen'}
                    onClick={() => toggleSpeakStep(idx, st.text)}
                  >
                    {isSpoken ? <IconStop size={11} /> : <IconSpeaker size={12} />}
                  </button>
                )}
                <button
                  type="button"
                  className="icon-btn sm"
                  aria-label={`Schritt ${idx + 1} entfernen`}
                  title="Schritt entfernen"
                  onClick={() => removeCompanionStep(idx)}
                >
                  <IconClose size={11} />
                </button>
              </div>
            </div>
          );
        })}
        <form className="companion-add-row" onSubmit={submitNewStep}>
          <input
            type="text"
            className="input sm grow"
            value={newStepText}
            onChange={(e) => setNewStepText(e.target.value)}
            placeholder="+ Eigenen Schritt hinzufügen …"
          />
          <button type="submit" className="btn outline sm" disabled={!newStepText.trim()} aria-label="Schritt hinzufügen">
            <IconPlus size={13} />
          </button>
        </form>
      </div>

      {session.shortcuts && session.shortcuts.length > 0 && (
        <div className="companion-shortcuts">
          <button
            type="button"
            className="companion-sec-toggle"
            aria-expanded={shortcutsOpen}
            onClick={() => setShortcutsOpen((o) => !o)}
          >
            <b>Schnell-Spickzettel ({session.shortcuts.length})</b>
            <small className="muted">{shortcutsOpen ? 'Einklappen' : 'Zeigen'}</small>
          </button>
          {shortcutsOpen && (
            <div className="companion-shortcut-list">
              {session.shortcuts.map((sc, idx) => (
                <button
                  key={idx}
                  type="button"
                  className="companion-shortcut-row"
                  onClick={() => copyShortcut(sc.keys)}
                  title="Klicken zum Kopieren"
                >
                  <span className="min0 grow">{sc.label}</span>
                  <code>{copiedKey === sc.keys ? 'Kopiert!' : sc.keys}</code>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      <div className="companion-pip-help">
        <button
          type="button"
          className="companion-sec-toggle"
          aria-expanded={helpOpen}
          onClick={() => setHelpOpen((o) => !o)}
        >
          <span>
            <IconSparkle size={13} /> <b>Pip-Bildschirmhilfe</b>
          </span>
          <small className="muted">{helpOpen ? 'Schließen' : 'Screenshot / Frage'}</small>
        </button>
        {helpOpen && (
          <div className="companion-pip-body">
            <small className="muted">
              Füge per <b>Strg+V</b> einen Screenshot ein oder lade ein Bild hoch:
            </small>
            {shotUrl && (
              <div className="companion-shot-preview">
                <img src={shotUrl} alt="Screenshot" />
                <button
                  type="button"
                  className="btn ghost sm"
                  onClick={() => {
                    setShotBlob(null);
                    setShotUrl('');
                  }}
                >
                  Entfernen
                </button>
              </div>
            )}
            <div className="row-gap">
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) attachBlob(f);
                  e.target.value = '';
                }}
              />
              <button type="button" className="btn outline sm" onClick={() => fileRef.current?.click()}>
                <IconUpload size={13} /> Bild wählen
              </button>
            </div>
            <textarea
              className="input sm"
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Was klappt gerade nicht oder welches Menü suchst du?"
            />
            <button
              type="button"
              className="btn primary sm"
              disabled={busy || (!question.trim() && !shotBlob)}
              onClick={() => void askPip()}
            >
              <IconSparkle size={13} /> {busy ? 'Pip schaut nach …' : 'Pip fragen'}
            </button>
            {helpErr && <small className="err-msg">{helpErr}</small>}
            {reply && (
              <div className="companion-reply">
                <Markdown text={reply} />
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
