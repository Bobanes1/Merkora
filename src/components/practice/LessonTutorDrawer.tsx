import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import { aiConfig, hasKey, streamSystemChat } from '../../lib/ai';
import { applyAiPreset, findMatchingPreset, presetSubtitle, useAiPresets } from '../../lib/aiPresets';
import { estimate } from '../../lib/costs';
import { buildLessonGlossary } from '../../lib/glossary';
import { buildLessonTutorSystem, lessonTutorSuggestions, type LessonTutorFocus } from '../../lib/lessonTutor';
import { useT } from '../../lib/i18n';
import type { PracticeSet } from '../../lib/practice';
import { detectSpeechLang } from '../../lib/speechLang';
import { markdownSpeech } from '../../lib/speechText';
import { useStore, type ChatMsg } from '../../lib/store';
import { notify } from '../../lib/undo';
import { useVoiceInput } from '../../lib/voiceInput';
import { CostHint } from '../CostHint';
import { IconCheck, IconChevronDown, IconClose, IconCopy, IconMic, IconNote, IconPlus, IconRefresh, IconSend, IconStop } from '../Icons';
import { Markdown } from '../Markdown';
import { Mascot, PipFace } from '../Mascot';
import { NoKeyNotice } from '../NoKey';
import { PortalMenu } from '../PortalMenu';
import { SpeakButton } from '../SpeakButton';
import { useChatWidth } from '../useChatWidth';
import { useFocusTrap } from '../useFocusTrap';
import type { SetHost } from './TaskPrimitives';

const QUICK_FOLLOWUPS = [
  { label: 'Einfacher', prompt: 'Erklär mir das noch einmal deutlich einfacher mit einem kurzen Beispiel.' },
  { label: 'Anderes Beispiel', prompt: 'Zeig mir dazu ein weiteres, konkretes Beispiel.' },
  { label: 'Prüf mich kurz', prompt: 'Stell mir dazu eine kurze Verständnisfrage zum Testen.' },
];

export type LessonTutorDrawerProps = {
  open: boolean;
  onClose: () => void;
  set: PracticeSet;
  host: SetHost;
  lessonTitle?: string;
  lessonNote?: string;
  onLessonNote?: (val: string) => void;
  focus?: LessonTutorFocus;
};

/**
 * Slide-over AI Tutor drawer anchored to the currently active lesson & step.
 * Preserves chat history on `PracticeSet.chat` (with local fallback when `host.updateSet` is omitted).
 */
export function LessonTutorDrawer({
  open,
  onClose,
  set,
  host,
  lessonTitle,
  lessonNote,
  onLessonNote,
  focus,
}: LessonTutorDrawerProps) {
  const { lang, l } = useT();
  const pipName = useStore((s) => s.data.game.pipName?.trim() || 'Pip');
  const displayName = useStore((s) => s.data.settings.displayName);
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
  const [localChat, setLocalChat] = useState<ChatMsg[]>(() => set.chat ?? []);
  const msgs = host.updateSet ? (set.chat ?? []) : localChat;
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;

  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [streamText, setStreamText] = useState('');
  const streamRef = useRef('');
  const abortRef = useRef<AbortController | null>(null);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [savedCardMsg, setSavedCardMsg] = useState<Record<number, string>>({});
  const [notedIdx, setNotedIdx] = useState<Record<number, boolean>>({});
  const [lastMsgFocus, setLastMsgFocus] = useState<string | undefined>(() =>
    (set.chat?.length ?? 0) > 0 ? undefined : focus?.label,
  );
  const lessonGlossary = useMemo(() => buildLessonGlossary(set), [set]);
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const [showJumpDown, setShowJumpDown] = useState(false);
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const drawerRef = useRef<HTMLElement>(null);
  const { width: chatWidth, resizing, onResizeStart, onResizeKeyDown, resetWidth } = useChatWidth(420);

  useFocusTrap(drawerRef, open, onClose, {
    capture: true,
    isTop: () => !document.querySelector('.modal-backdrop, .mk-select-menu'),
  });

  const commitChat = (next: ChatMsg[]) => {
    msgsRef.current = next;
    setLocalChat(next);
    host.updateSet?.({ chat: next });
  };

  useEffect(() => {
    if (!host.updateSet) setLocalChat(set.chat ?? []);
  }, [set.id, set.chat, host.updateSet]);

  useEffect(() => {
    setLastMsgFocus(undefined);
  }, [set.id]);

  const voice = useVoiceInput({
    lang: detectSpeechLang(`${set.topic} ${lessonTitle ?? ''}`, 'de'),
    continuous: false,
    onFinal: (t) => setInput((prev) => (prev ? `${prev} ${t}` : t)),
  });

  const handleChatScroll = () => {
    const el = scrollRef.current;
    if (!el) return;
    const atBottom = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
    pinnedRef.current = atBottom;
    setShowJumpDown(!atBottom);
  };

  const jumpToBottom = () => {
    const el = scrollRef.current;
    pinnedRef.current = true;
    setShowJumpDown(false);
    if (el) el.scrollTop = el.scrollHeight;
  };

  useEffect(() => {
    if (!open || !pinnedRef.current) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open, msgs.length, busy, streamText]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => {
      window.clearTimeout(t);
    };
  }, [open]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const systemPrompt = useMemo(
    () =>
      buildLessonTutorSystem({
        set,
        lessonTitle,
        skillTitle: host.skillTitle,
        level: host.level,
        depth: host.depth,
        focus,
        uiLang: lang,
        displayName,
      }),
    [set, lessonTitle, host.skillTitle, host.level, host.depth, focus, lang, displayName],
  );

  const suggestions = useMemo(() => lessonTutorSuggestions(focus, lang), [focus, lang]);
  const ready = hasKey('chat');
  const noSpoiler = focus?.kind === 'task' && !focus.settled;
  const stepFocusChip = msgs.length > 0 && focus?.label && focus.label !== lastMsgFocus ? suggestions[0] : undefined;

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setLastMsgFocus(focus?.label);
    setInput('');
    setError('');
    setStreamText('');
    streamRef.current = '';
    pinnedRef.current = true;
    setShowJumpDown(false);
    const history: ChatMsg[] = [...msgsRef.current, { role: 'user', content: t }];
    commitChat(history);
    requestAnimationFrame(() => {
      if (pinnedRef.current && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    });
    setBusy(true);
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    abortRef.current = ac;
    try {
      const reply = await streamSystemChat(
        systemPrompt,
        history,
        (partial) => {
          streamRef.current = partial;
          setStreamText(partial);
        },
        ac?.signal,
      );
      streamRef.current = '';
      setStreamText('');
      commitChat([...msgsRef.current, { role: 'assistant', content: reply.trim() || '…' }]);
    } catch (e) {
      if ((e as Error).name === 'AbortError') {
        const partial = streamRef.current.trim();
        if (partial) commitChat([...msgsRef.current, { role: 'assistant', content: partial }]);
        streamRef.current = '';
        setStreamText('');
      } else {
        setError((e as Error).message);
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  };

  const resetChat = () => {
    abortRef.current?.abort();
    streamRef.current = '';
    setStreamText('');
    setError('');
    setSavedCardMsg({});
    setNotedIdx({});
    setLastMsgFocus(undefined);
    commitChat([]);
  };

  const copyMsg = (idx: number, content: string) => {
    void navigator.clipboard?.writeText(content).catch(() => undefined);
    setCopiedIdx(idx);
    window.setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 1500);
  };

  const saveAsCard = (idx: number, content: string) => {
    let front = lessonTitle || set.topic;
    for (let j = idx - 1; j >= 0; j--) {
      if (msgs[j].role === 'user') {
        front = msgs[j].content.trim();
        break;
      }
    }
    const cleanBack = content.replace(/^#+\s*/gm, '').trim();
    if (!cleanBack) return;
    const msg = host.saveCard(front, cleanBack, false);
    setSavedCardMsg((prev) => ({ ...prev, [idx]: msg || 'Gespeichert' }));
  };

  const appendToNote = (idx: number, content: string) => {
    if (!onLessonNote) return;
    const compact = content
      .replace(/^#+\s*/gm, '')
      .replace(/\n{3,}/g, '\n\n')
      .trim();
    if (!compact) return;
    const prev = lessonNote?.trim();
    onLessonNote(prev ? `${prev}\n\n${compact}` : compact);
    setNotedIdx((p) => ({ ...p, [idx]: true }));
  };

  if (!open || typeof document === 'undefined') return null;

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
        aria-label={`KI-Tutor ${pipName} zur Lektion`}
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
          <b>{l(`Tutor ${pipName}`, `Tutor ${pipName}`, `Tuteur ${pipName}`)}</b>
          <span className="grow" />
          {presets.length > 0 && (
            <div className="chat-preset-wrap">
              <button
                type="button"
                className="btn ghost sm chat-preset-btn"
                aria-expanded={presetMenu}
                aria-haspopup="menu"
                title={l('KI-Preset direkt wechseln', 'Switch AI preset', 'Changer de préréglage IA')}
                onClick={() => setPresetMenu((v) => !v)}
              >
                <span>{activePreset ? activePreset.name : aiConfig('chat').model.split('/').pop()}</span>
                <IconChevronDown size={12} />
              </button>
              {presetMenu && (
                <PortalMenu className="ai-preset-pop" align="right" onClose={() => setPresetMenu(false)}>
                  <div className="ai-preset-pop-head">{l('KI-Preset wechseln', 'Switch AI preset', 'Changer de préréglage IA')}</div>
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
                            notify(l(`KI-Preset: ${p.name}`, `AI preset: ${p.name}`, `Préréglage IA : ${p.name}`));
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
            <button type="button" className="btn ghost sm" onClick={resetChat}>
              <IconRefresh size={14} /> {l('Neuer Chat', 'New chat', 'Nouveau chat')}
            </button>
          )}
          <button type="button" className="icon-btn" aria-label={l('Tutor schließen', 'Close tutor', 'Fermer le tuteur')} onClick={onClose}>
            <IconClose />
          </button>
        </div>

        <div className="lt-context-bar">
          <span className="lt-context-label" title={focus?.label || lessonTitle || set.topic}>
            {l('Aktuell:', 'Current:', 'Actuel :')} {focus?.label || lessonTitle || set.topic}
          </span>
          {noSpoiler && (
            <span className="lt-nospoil" title={l('Pip gibt Denkanstöße statt direkt die Lösung zu verraten', 'Hints without spoiling the final answer', 'Indices sans spoiler')}>
              {l('Ohne Spoiler', 'No spoilers', 'Sans spoiler')}
            </span>
          )}
        </div>

        <div
          ref={scrollRef}
          className="chat-scroll"
          onScroll={handleChatScroll}
          onWheel={(e) => {
            if (e.deltaY < 0) {
              pinnedRef.current = false;
              setShowJumpDown(true);
            }
          }}
        >
          {!ready ? (
            <NoKeyNotice compact />
          ) : msgs.length === 0 ? (
            <div className="chat-empty">
              <Mascot who="pip" mood="wave" size={88} />
              <p>{l(`Frag mich alles zu „${lessonTitle || set.topic}“!`, `Ask me anything about “${lessonTitle || set.topic}”!`, `Posez vos questions sur « ${lessonTitle || set.topic} » !`)}</p>
              {suggestions.map((s) => (
                <button type="button" key={s} className="chip" onClick={() => void send(s)}>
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
                    <Markdown text={m.content} extraGlossary={lessonGlossary} />
                    <div className="chat-msg-actions">
                      <button type="button" className="chat-act-btn" title="Antwort kopieren" onClick={() => copyMsg(i, m.content)}>
                        {copiedIdx === i ? <IconCheck size={12} /> : <IconCopy size={12} />} {copiedIdx === i ? 'Kopiert' : 'Kopieren'}
                      </button>
                      <SpeakButton text={markdownSpeech(m.content)} label="Vorlesen" className="chat-act-btn" withText />
                      <button
                        type="button"
                        className="chat-act-btn"
                        disabled={!!savedCardMsg[i]}
                        title="Frage & Antwort als Karteikarte speichern"
                        onClick={() => saveAsCard(i, m.content)}
                      >
                        {savedCardMsg[i] ? <IconCheck size={12} /> : <IconPlus size={12} />}{' '}
                        {savedCardMsg[i] ? 'Als Karte' : 'Als Karte'}
                      </button>
                      {onLessonNote && (
                        <button
                          type="button"
                          className="chat-act-btn"
                          disabled={!!notedIdx[i]}
                          title="Antwort in deine Lektions-Notiz übernehmen"
                          onClick={() => appendToNote(i, m.content)}
                        >
                          {notedIdx[i] ? <IconCheck size={12} /> : <IconNote size={12} />}{' '}
                          {notedIdx[i] ? 'In Notiz' : 'In Notiz'}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div key={i} className={`msg ${m.role}`}>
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
                  <Markdown text={streamText} extraGlossary={lessonGlossary} />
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
          {showJumpDown && (
            <button
              type="button"
              className="chat-jump-down"
              aria-label={l('Nach unten', 'Scroll to bottom', 'Aller en bas')}
              title={l('Nach unten', 'Scroll to bottom', 'Aller en bas')}
              onClick={jumpToBottom}
            >
              ↓
            </button>
          )}
        </div>

        {ready && msgs.length > 0 && !busy && (
          <div className="chat-quickbar">
            {stepFocusChip && (
              <button
                type="button"
                className="chip is-step-focus"
                onClick={() => void send(stepFocusChip)}
              >
                ✦ {stepFocusChip}
              </button>
            )}
            {QUICK_FOLLOWUPS.map((q) => {
              const label = q.label === 'Einfacher' ? l('Einfacher', 'Simpler', 'Plus simple') : q.label === 'Anderes Beispiel' ? l('Anderes Beispiel', 'Another example', 'Autre exemple') : l('Prüf mich kurz', 'Quiz me', 'Teste-moi');
              return (
              <button key={q.label} type="button" className="chip" onClick={() => void send(q.prompt)}>
                {label}
              </button>
              );
            })}
          </div>
        )}

        <form
          className="chat-input"
          onSubmit={(e) => {
            e.preventDefault();
            voice.stop();
            void send(input);
          }}
        >
          {voice.supported && (
            <button
              type="button"
              className={`icon-btn sm chat-mic${voice.listening ? ' on' : ''}`}
              disabled={!ready || busy}
              aria-label={voice.listening ? 'Diktat stoppen' : 'Frage einsprechen'}
              title={voice.listening ? 'Diktat stoppen' : 'Per Mikrofon diktieren'}
              onClick={() => voice.toggle()}
            >
              {voice.listening ? <IconStop size={15} /> : <IconMic size={15} />}
            </button>
          )}
          <textarea
            ref={inputRef}
            rows={2}
            value={input}
            disabled={!ready}
            placeholder={voice.listening ? voice.interim || l('Ich höre zu …', 'Listening …', 'Écoute …') : l('Stell eine Frage zu diesem Schritt …', 'Ask a question about this step …', 'Posez une question sur cette étape …')}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                voice.stop();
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
          est={estimate.chat(systemPrompt.length, msgs.slice(-12).reduce((n, m) => n + m.content.length, 0) + input.length)}
        />
      </aside>
    </>,
    document.body,
  );
}
