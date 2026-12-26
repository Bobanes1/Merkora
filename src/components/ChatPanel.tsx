import { useEffect, useMemo, useRef, useState, type CSSProperties } from 'react';
import { SECOND_MODEL } from '../config';
import { CostHint } from './CostHint';
import { estimate } from '../lib/costs';
import { aiConfig, hasKey, materialFrom, streamTutorReply, type TutorFocus } from '../lib/ai';
import { applyAiPreset, findMatchingPreset, presetSubtitle, useAiPresets, type AiPreset } from '../lib/aiPresets';
import { setPiiGuardHandler, type PiiGuardDecision, type PiiGuardPromptInfo } from '../lib/piiGuard';
import { addCards, getState, setChatKey, setSettings, updateDeck, useStore, type Deck } from '../lib/store';
import { notify } from '../lib/undo';
import { IconCheck, IconChevronDown, IconClose, IconCopy, IconMic, IconPlus, IconRefresh, IconSend, IconShield, IconStop } from './Icons';
import { Mascot, PipFace } from './Mascot';
import { Markdown } from './Markdown';
import { NoKeyNotice } from './NoKey';
import { PortalMenu } from './PortalMenu';
import { SpeakButton } from './SpeakButton';
import { useChatWidth } from './useChatWidth';
import { markdownSpeech } from '../lib/speechText';
import { detectSpeechLang } from '../lib/speechLang';
import { useVoiceInput } from '../lib/voiceInput';

const SUGGESTIONS = [
  'Fasse dieses Deck für mich zusammen.',
  'Stell mir eine prüfungsähnliche Frage.',
  'Wie lerne ich das am besten?',
];
const QUICK_FOLLOWUPS = [
  { label: 'Einfacher erklären', prompt: 'Erklär mir das noch einmal deutlich einfacher mit einem Alltagsbeispiel.' },
  { label: 'Eselsbrücke', prompt: 'Gib mir eine gute Eselsbrücke oder einen kurzen Merksatz dazu.' },
  { label: 'Quizfrage', prompt: 'Stell mir dazu eine kurze Verständnisfrage, um mich abzufragen.' },
];

/** Pip's head – still, small. */
export const TutorFace = ({ size = 64 }: { size?: number }) => <PipFace size={size} />;

export function ChatPanel({
  deck,
  onClose,
  focus,
}: {
  deck: Deck;
  onClose: () => void;
  focus?: TutorFocus;
}) {
  const [input, setInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [streamText, setStreamText] = useState('');
  const streamTextRef = useRef('');
  const abortRef = useRef<AbortController | null>(null);
  const pipName = useStore((s) => s.data.game.pipName?.trim() || 'Pip');
  const apiKey = useStore((s) => s.apiKey);
  const chatKey = useStore((s) => s.chatKey);
  const settings = useStore((s) => s.data.settings);
  const presets = useAiPresets();
  const [presetMenu, setPresetMenu] = useState(false);
  const useChatTarget = Boolean(SECOND_MODEL && settings.chatSeparate);
  const activePreset = useMemo(
    () =>
      findMatchingPreset(
        presets,
        useChatTarget
          ? {
              provider: settings.chatProvider,
              model: settings.chatModel,
              baseUrl: settings.chatBaseUrl,
              reasoningEffort: settings.reasoningEffort,
              claudeBatch: settings.claudeBatch,
              apiKey: chatKey || (settings.chatProvider === settings.provider ? apiKey : ''),
            }
          : {
              provider: settings.provider,
              model: settings.model,
              baseUrl: settings.baseUrl,
              reasoningEffort: settings.reasoningEffort,
              claudeBatch: settings.claudeBatch,
              apiKey,
            },
        useChatTarget ? null : undefined,
      ),
    [
      presets,
      useChatTarget,
      settings.chatProvider,
      settings.chatModel,
      settings.chatBaseUrl,
      settings.provider,
      settings.model,
      settings.baseUrl,
      settings.reasoningEffort,
      settings.claudeBatch,
      apiKey,
      chatKey,
    ],
  );
  const applyChatOrGenPreset = (p: AiPreset) => {
    if (useChatTarget) {
      setSettings({
        chatProvider: p.provider,
        chatModel: p.model,
        chatBaseUrl: p.baseUrl ?? '',
        reasoningEffort: p.reasoningEffort ?? 'auto',
      });
      setChatKey(p.provider === 'local' ? '' : (p.apiKey ?? ''));
    } else {
      applyAiPreset(p);
    }
  };
  const [pendingPii, setPendingPii] = useState<{
    info: PiiGuardPromptInfo;
    resolve: (d: PiiGuardDecision) => void;
  } | null>(null);
  const pendingPiiRef = useRef<{ resolve: (d: PiiGuardDecision) => void } | null>(null);
  const [error, setError] = useState('');
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);
  const [savedIdx, setSavedIdx] = useState<Record<number, boolean>>({});
  const scrollRef = useRef<HTMLDivElement>(null);
  const pinnedRef = useRef(true);
  const [showJumpDown, setShowJumpDown] = useState(false);
  const { width: chatWidth, resizing, onResizeStart, onResizeKeyDown, resetWidth } = useChatWidth(380);
  const msgs = deck.chat;
  const voice = useVoiceInput({
    lang: detectSpeechLang(deck.name, 'de'),
    continuous: false,
    onFinal: (t) => setInput((prev) => (prev ? `${prev} ${t}` : t)),
  });

  useEffect(() => {
    const unregister = setPiiGuardHandler(
      (info) =>
        new Promise<PiiGuardDecision>((resolve) => {
          pendingPiiRef.current = { resolve };
          setPendingPii({ info, resolve });
        }),
    );
    return () => {
      unregister();
      pendingPiiRef.current?.resolve('cancel');
      pendingPiiRef.current = null;
      abortRef.current?.abort();
    };
  }, []);

  const resolvePiiDecision = (decision: PiiGuardDecision) => {
    const cur = pendingPii;
    pendingPiiRef.current = null;
    setPendingPii(null);
    if (decision === 'switch-local') {
      notify('Wechsle zu Merkora Lokal (0 € & 100 % lokal)');
    } else if (decision === 'anonymize') {
      notify('Persönliche Daten lokal anonymisiert');
    }
    cur?.resolve(decision);
  };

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
    if (!pinnedRef.current) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [msgs.length, busy, streamText]);

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setInput('');
    setError('');
    streamTextRef.current = '';
    setStreamText('');
    pinnedRef.current = true;
    setShowJumpDown(false);
    const history = [...deck.chat, { role: 'user' as const, content: t }];
    updateDeck(deck.id, { chat: history });
    requestAnimationFrame(() => {
      if (pinnedRef.current && scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    });
    setBusy(true);
    const ac = typeof AbortController !== 'undefined' ? new AbortController() : null;
    abortRef.current = ac;
    try {
      const fresh = getState().data.decks.find((d) => d.id === deck.id) ?? deck;
      const reply = await streamTutorReply(
        fresh.name,
        materialFrom(fresh.source, fresh.cards, 16000),
        history,
        (partial) => {
          streamTextRef.current = partial;
          setStreamText(partial);
        },
        ac?.signal,
        focus,
      );
      streamTextRef.current = '';
      setStreamText('');
      updateDeck(deck.id, (d) => ({ chat: [...d.chat, { role: 'assistant', content: reply.trim() || '…' }] }));
    } catch (e) {
      if ((e as Error).name === 'AbortError') {
        const partial = streamTextRef.current.trim();
        if (partial) {
          updateDeck(deck.id, (d) => ({ chat: [...d.chat, { role: 'assistant', content: partial }] }));
        }
        streamTextRef.current = '';
        setStreamText('');
      } else {
        setError((e as Error).message);
      }
    } finally {
      abortRef.current = null;
      setBusy(false);
    }
  };

  const copyMsg = (idx: number, content: string) => {
    void navigator.clipboard?.writeText(content).catch(() => undefined);
    setCopiedIdx(idx);
    window.setTimeout(() => setCopiedIdx((cur) => (cur === idx ? null : cur)), 1500);
  };

  const saveAsCard = (idx: number, content: string) => {
    // Use the immediately preceding user message as the card front (fallback: deck name)
    let front = deck.name;
    for (let j = idx - 1; j >= 0; j--) {
      if (msgs[j].role === 'user') {
        front = msgs[j].content.trim();
        break;
      }
    }
    const cleanBack = content.replace(/^#+\s*/gm, '').trim();
    if (!cleanBack) return;
    addCards(deck.id, [{ front, back: cleanBack, tags: ['Tutor'] }]);
    setSavedIdx((s) => ({ ...s, [idx]: true }));
  };

  const ready = hasKey('chat');

  return (
    <aside
      className={`chat-panel${resizing ? ' is-resizing' : ''}`}
      style={{ '--chat-w': `${chatWidth}px` } as CSSProperties}
      aria-label="KI-Tutor"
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
        <b>Tutor {pipName}</b>
        <span className="grow" />
        {presets.length > 0 && (
          <div className="chat-preset-wrap">
            <button
              type="button"
              className="btn ghost sm chat-preset-btn"
              aria-expanded={presetMenu}
              aria-haspopup="menu"
              title="KI-Preset direkt wechseln"
              onClick={() => setPresetMenu((v) => !v)}
            >
              <span>{activePreset ? activePreset.name : aiConfig('chat').model.split('/').pop()}</span>
              <IconChevronDown size={12} />
            </button>
            {presetMenu && (
              <PortalMenu className="ai-preset-pop" align="right" onClose={() => setPresetMenu(false)}>
                <div className="ai-preset-pop-head">{useChatTarget ? 'Chat-Preset wechseln' : 'KI-Preset wechseln'}</div>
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
                          applyChatOrGenPreset(p);
                          setPresetMenu(false);
                          notify(useChatTarget ? `Chat-Preset: ${p.name}` : `KI-Preset: ${p.name}`);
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
          <button type="button" className="btn ghost sm" onClick={() => updateDeck(deck.id, { chat: [] })}>
            <IconRefresh size={14} /> Neuer Chat
          </button>
        )}
        <button type="button" className="icon-btn" aria-label="Tutor schließen" onClick={onClose}>
          <IconClose />
        </button>
      </div>
      {focus && (
        <div className="lt-context-bar">
          <span className="lt-context-label" title={focus.label}>
            Aktuell: {focus.label}
          </span>
          {focus.noSpoiler && (
            <span className="lt-nospoil" title="Pip gibt Denkanstöße statt direkt die Antwort zu verraten">
              Ohne Spoiler
            </span>
          )}
        </div>
      )}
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
            <Mascot who="pip" mood="wave" size={104} />
            <p>Hallo! Wobei kann ich dir bei „{deck.name}“ helfen?</p>
            {SUGGESTIONS.map((s) => (
              <button type="button" key={s} className="chip" onClick={() => send(s)}>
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
                  <Markdown text={m.content} />
                  <div className="chat-msg-actions">
                    <button
                      type="button"
                      className="chat-act-btn"
                      title="Antwort kopieren"
                      onClick={() => copyMsg(i, m.content)}
                    >
                      {copiedIdx === i ? <IconCheck size={12} /> : <IconCopy size={12} />} {copiedIdx === i ? 'Kopiert' : 'Kopieren'}
                    </button>
                    <SpeakButton text={markdownSpeech(m.content)} label="Vorlesen" className="chat-act-btn" withText />
                    <button
                      type="button"
                      className="chat-act-btn"
                      disabled={!!savedIdx[i]}
                      title="Frage & Antwort als neue Karteikarte ins Deck speichern"
                      onClick={() => saveAsCard(i, m.content)}
                    >
                      {savedIdx[i] ? <IconCheck size={12} /> : <IconPlus size={12} />} {savedIdx[i] ? 'Als Karte gespeichert' : 'Als Karteikarte'}
                    </button>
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
                <Markdown text={streamText} />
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
        {pendingPii && (
          <div className="panel" role="alertdialog" aria-label="Datenschutz-Schleuse" style={{ margin: '8px 0', padding: '10px 12px' }}>
            <div className="row-gap" style={{ alignItems: 'center', marginBottom: 4 }}>
              <IconShield size={15} />
              <b>Datenschutz-Schleuse: Persönliche Daten erkannt</b>
            </div>
            <p className="muted small" style={{ margin: '0 0 8px' }}>
              Vor dem Senden an die Cloud ({pendingPii.info.model}) wurden gefunden: <b>{pendingPii.info.summary}</b>.
            </p>
            <div className="row-gap" style={{ flexWrap: 'wrap' }}>
              <button type="button" className="btn primary sm" onClick={() => resolvePiiDecision('anonymize')}>
                Anonymisiert senden
              </button>
              <button type="button" className="btn outline sm" onClick={() => resolvePiiDecision('switch-local')}>
                Zu Merkora Lokal wechseln
              </button>
              <button type="button" className="btn ghost sm" onClick={() => resolvePiiDecision('send-raw')}>
                Trotzdem senden
              </button>
              <button type="button" className="btn ghost sm" onClick={() => resolvePiiDecision('cancel')}>
                Abbrechen
              </button>
            </div>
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
            aria-label="Nach unten zu neuer Nachricht"
            title="Nach unten"
            onClick={jumpToBottom}
          >
            ↓
          </button>
        )}
      </div>
      {ready && msgs.length > 0 && !busy && (
        <div className="chat-quickbar">
          {QUICK_FOLLOWUPS.map((q) => (
            <button key={q.label} type="button" className="chip" onClick={() => send(q.prompt)}>
              {q.label}
            </button>
          ))}
        </div>
      )}
      <form
        className="chat-input"
        onSubmit={(e) => {
          e.preventDefault();
          voice.stop();
          send(input);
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
          rows={2}
          value={input}
          disabled={!ready}
          placeholder={voice.listening ? voice.interim || 'Ich höre zu …' : 'Was möchtest du wissen?'}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
              e.preventDefault();
              voice.stop();
              send(input);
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
        est={estimate.chat(
          materialFrom(deck.source, deck.cards, 16000).length + (focus?.context.length ?? 0),
          msgs.slice(-12).reduce((n, m) => n + m.content.length, 0) + input.length,
        )}
      />
    </aside>
  );
}
