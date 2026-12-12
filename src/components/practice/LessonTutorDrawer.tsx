import { useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { hasKey, streamSystemChat } from '../../lib/ai';
import { estimate } from '../../lib/costs';
import { buildLessonTutorSystem, lessonTutorSuggestions, type LessonTutorFocus } from '../../lib/lessonTutor';
import type { PracticeSet } from '../../lib/practice';
import { detectSpeechLang } from '../../lib/speechLang';
import { markdownSpeech } from '../../lib/speechText';
import { useStore, type ChatMsg } from '../../lib/store';
import { useVoiceInput } from '../../lib/voiceInput';
import { CostHint } from '../CostHint';
import { IconCheck, IconClose, IconCopy, IconMic, IconNote, IconPlus, IconRefresh, IconSend, IconStop } from '../Icons';
import { Markdown } from '../Markdown';
import { Mascot, PipFace } from '../Mascot';
import { NoKeyNotice } from '../NoKey';
import { SpeakButton } from '../SpeakButton';
import type { SetHost } from './PracticeSetView';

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
  const pipName = useStore((s) => s.data.game.pipName?.trim() || 'Pip');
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
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  const commitChat = (next: ChatMsg[]) => {
    msgsRef.current = next;
    setLocalChat(next);
    host.updateSet?.({ chat: next });
  };

  useEffect(() => {
    if (!host.updateSet) setLocalChat(set.chat ?? []);
  }, [set.id, set.chat, host.updateSet]);

  const voice = useVoiceInput({
    lang: detectSpeechLang(`${set.topic} ${lessonTitle ?? ''}`, 'de'),
    continuous: false,
    onFinal: (t) => setInput((prev) => (prev ? `${prev} ${t}` : t)),
  });

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [open, msgs.length, busy, streamText]);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKey, true);
    };
  }, [open, onClose]);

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
      }),
    [set, lessonTitle, host.skillTitle, host.level, host.depth, focus],
  );

  const suggestions = useMemo(() => lessonTutorSuggestions(focus), [focus]);
  const ready = hasKey('chat');
  const noSpoiler = focus?.kind === 'task' && !focus.settled;

  const send = async (text: string) => {
    const t = text.trim();
    if (!t || busy) return;
    setInput('');
    setError('');
    setStreamText('');
    streamRef.current = '';
    const history: ChatMsg[] = [...msgsRef.current, { role: 'user', content: t }];
    commitChat(history);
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
      <aside className="chat-panel lt-drawer" role="dialog" aria-label={`KI-Tutor ${pipName} zur Lektion`}>
        <div className="chat-head">
          <PipFace size={26} />
          <b>Tutor {pipName}</b>
          <span className="grow" />
          {msgs.length > 0 && (
            <button type="button" className="btn ghost sm" onClick={resetChat}>
              <IconRefresh size={14} /> Neuer Chat
            </button>
          )}
          <button type="button" className="icon-btn" aria-label="Tutor schließen" onClick={onClose}>
            <IconClose />
          </button>
        </div>

        <div className="lt-context-bar">
          <span className="lt-context-label" title={focus?.label || lessonTitle || set.topic}>
            Aktuell: {focus?.label || lessonTitle || set.topic}
          </span>
          {noSpoiler && (
            <span className="lt-nospoil" title="Pip gibt Denkanstöße statt direkt die Lösung zu verraten">
              Ohne Spoiler
            </span>
          )}
        </div>

        <div className="chat-scroll">
          {!ready ? (
            <NoKeyNotice compact />
          ) : msgs.length === 0 ? (
            <div className="chat-empty">
              <Mascot who="pip" mood="wave" size={88} />
              <p>Frag mich alles zu „{lessonTitle || set.topic}“!</p>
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
                    <Markdown text={m.content} />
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
          {error && (
            <div className="form-error" role="alert">
              {error}
            </div>
          )}
          <div ref={endRef} />
        </div>

        {ready && msgs.length > 0 && !busy && (
          <div className="chat-quickbar">
            {QUICK_FOLLOWUPS.map((q) => (
              <button key={q.label} type="button" className="chip" onClick={() => void send(q.prompt)}>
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
            placeholder={voice.listening ? voice.interim || 'Ich höre zu …' : 'Stell eine Frage zu diesem Schritt …'}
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
          est={estimate.chat(systemPrompt.length, msgs.slice(-12).reduce((n, m) => n + m.content.length, 0) + input.length)}
        />
      </aside>
    </>,
    document.body,
  );
}
