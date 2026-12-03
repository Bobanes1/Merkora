import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ARTICLE_BANK,
  DRILL_LANG_LABEL,
  VERB_BANK,
  buildClozeDrillFromCard,
  checkLanguageAnswer,
  extractArticleItemsFromDeck,
  type ArticleItem,
  type DrillLang,
} from '../../lib/languageDrills';
import { htmlToText } from '../../lib/content';
import { speak } from '../../lib/speech';
import { type SpeechLang } from '../../lib/speechLang';
import { addXp, useData } from '../../lib/store';
import { playUi } from '../../lib/uiSound';
import {
  IconCheck,
  IconClose,
  IconEye,
  IconEyeOff,
  IconFlame,
  IconPlay,
  IconRefresh,
  IconSparkle,
  IconSpeaker,
  IconTrophy,
} from '../Icons';

type StudioMode = 'verbs' | 'articles' | 'listen' | 'cloze';
type RewardGain = { id: number; xp: number; praise: string; note?: string; peeked?: boolean };

const PRAISES = ['Perfekt!', 'Sitzt!', 'Genau richtig!', 'Stark!', 'Läuft!'];

/**
 * Offline Language & Grammar Studio:
 * Conjugation drills, Article/Gender training, Hear -> Type (Piper/OS TTS), and Sentence Cloze on user decks.
 */
export function LanguageStudioTool() {
  const data = useData();
  const [mode, setMode] = useState<StudioMode>('verbs');
  const [lang, setLang] = useState<DrillLang>('fr');
  const [verbIdx, setVerbIdx] = useState(0);
  const [tenseKey, setTenseKey] = useState('');
  const [pronounIdx, setPronounIdx] = useState(0);
  const [answer, setAnswer] = useState('');
  const [verdict, setVerdict] = useState<{ ok: boolean; almost: boolean; expected: string } | null>(null);

  // Reward & spoiler-control state
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [sessionXp, setSessionXp] = useState(0);
  const [roundCount, setRoundCount] = useState(0);
  const [solvedMap, setSolvedMap] = useState<Record<string, number[]>>({});
  const [showTable, setShowTable] = useState(false);
  const [peekedCurrent, setPeekedCurrent] = useState(false);
  const [lastGain, setLastGain] = useState<RewardGain | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Article state
  const [artLang, setArtLang] = useState<'all' | 'de' | 'fr' | 'es' | 'it'>('all');
  const [artIdx, setArtIdx] = useState(0);
  const [artPicked, setArtPicked] = useState<string | null>(null);

  // Deck-based Listen & Cloze drills
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived && d.cards.length > 0), [data.decks]);
  const [deckId, setDeckId] = useState(() => activeDecks[0]?.id ?? '');
  const selectedDeck = activeDecks.find((d) => d.id === deckId) ?? activeDecks[0];
  const [cardIdx, setCardIdx] = useState(0);

  const langVerbs = useMemo(() => VERB_BANK.filter((v) => v.lang === lang), [lang]);
  const verb = langVerbs[verbIdx % Math.max(1, langVerbs.length)];
  const tenseNames = verb ? Object.keys(verb.tenses) : [];
  const activeTense = tenseNames.includes(tenseKey) ? tenseKey : tenseNames[0];
  const tenseData = verb && activeTense ? verb.tenses[activeTense] : null;
  const pIdx = tenseData ? pronounIdx % tenseData.pronouns.length : 0;
  const verbKey = verb && activeTense ? `${verb.id}:${activeTense}` : '';
  const solvedForVerb = verbKey ? solvedMap[verbKey] ?? [] : [];

  const deckArticles = useMemo(
    () => (selectedDeck ? extractArticleItemsFromDeck(selectedDeck.cards) : []),
    [selectedDeck],
  );
  const articlePool: ArticleItem[] = useMemo(() => {
    const base = artLang === 'all' ? ARTICLE_BANK : ARTICLE_BANK.filter((a) => a.lang === artLang);
    const merged = [...deckArticles, ...base];
    return merged.length ? merged : ARTICLE_BANK;
  }, [artLang, deckArticles]);
  const curArticle = articlePool[artIdx % articlePool.length];

  const curCard = selectedDeck ? selectedDeck.cards[cardIdx % selectedDeck.cards.length] : undefined;
  const curFrontPlain = curCard ? htmlToText(curCard.front) : '';
  const curBackPlain = curCard ? htmlToText(curCard.back) : '';
  const clozeItem = useMemo(
    () => (curCard ? buildClozeDrillFromCard(curCard.front, curCard.back) : null),
    [curCard],
  );

  const awardAnswer = (
    ok: boolean,
    opts?: { almost?: boolean; peeked?: boolean; bonusXp?: number; bonusNote?: string },
  ) => {
    if (!ok) {
      setStreak(0);
      playUi('wrong');
      setLastGain(null);
      return;
    }
    if (opts?.peeked) {
      playUi('tick');
      setLastGain({ id: Date.now(), xp: 0, praise: 'Mit Spickzettel gelöst', peeked: true });
      return;
    }
    const nextStreak = streak + 1;
    setStreak(nextStreak);
    setBestStreak((b) => Math.max(b, nextStreak));
    setRoundCount((c) => c + 1);
    const streakBonus = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : 0;
    const milestone = nextStreak % 5 === 0 ? 10 : 0;
    const xp = (opts?.almost ? 3 : 5) + streakBonus + milestone + (opts?.bonusXp ?? 0);
    addXp(xp);
    setSessionXp((x) => x + xp);
    if (opts?.bonusXp) playUi('level');
    else if (milestone > 0) playUi('unlock');
    else playUi('right');
    const praise = opts?.almost ? 'Fast perfekt (Akzent beachten)' : PRAISES[(nextStreak - 1) % PRAISES.length];
    const note = opts?.bonusNote ?? (milestone > 0 ? `${nextStreak}er-Serie! +10 Bonus-XP` : undefined);
    setLastGain({ id: Date.now(), xp, praise, note });
  };

  const resetPromptState = () => {
    setAnswer('');
    setVerdict(null);
    setLastGain(null);
    setPeekedCurrent(showTable);
  };

  const nextVerb = () => {
    setAnswer('');
    setVerdict(null);
    setLastGain(null);
    setPeekedCurrent(showTable);
    if (tenseData && pronounIdx + 1 < tenseData.pronouns.length) {
      setPronounIdx((i) => i + 1);
    } else {
      setPronounIdx(0);
      setVerbIdx((i) => (i + 1) % langVerbs.length);
    }
    queueMicrotask(() => inputRef.current?.focus());
  };

  const submitVerb = (e: React.FormEvent) => {
    e.preventDefault();
    if (verdict !== null) {
      nextVerb();
      return;
    }
    if (!tenseData || !verbKey) return;
    const expected = tenseData.forms[pIdx];
    const res = checkLanguageAnswer(expected, answer);
    setVerdict(res);
    if (res.ok && !peekedCurrent) {
      const already = solvedForVerb.includes(pIdx);
      const nextSolved = already ? solvedForVerb : [...solvedForVerb, pIdx];
      if (!already) {
        setSolvedMap((prev) => ({ ...prev, [verbKey]: nextSolved }));
      }
      const justMastered = !already && nextSolved.length === tenseData.pronouns.length;
      awardAnswer(true, {
        almost: res.almost,
        bonusXp: justMastered ? 15 : 0,
        bonusNote: justMastered ? 'Verb komplett gemeistert! +15 Bonus-XP' : undefined,
      });
    } else {
      awardAnswer(res.ok, { almost: res.almost, peeked: peekedCurrent });
    }
  };

  const pickArticle = (opt: string) => {
    if (!curArticle || artPicked) return;
    setArtPicked(opt);
    awardAnswer(opt === curArticle.article);
  };

  const nextArticle = () => {
    setArtIdx((i) => i + 1);
    setArtPicked(null);
    setLastGain(null);
  };

  // Keyboard flow in Article mode: 1..3 picks option, Enter/Space moves to next word
  useEffect(() => {
    if (mode !== 'articles' || !curArticle) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey) return;
      const el = e.target as HTMLElement | null;
      if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.tagName === 'SELECT')) return;
      const idx = Number(e.key) - 1;
      if (!artPicked && idx >= 0 && idx < curArticle.options.length) {
        e.preventDefault();
        pickArticle(curArticle.options[idx]);
      } else if (artPicked && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        nextArticle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode, curArticle, artPicked, streak]);

  const nextCard = () => {
    setAnswer('');
    setVerdict(null);
    setLastGain(null);
    setCardIdx((i) => i + 1);
    queueMicrotask(() => inputRef.current?.focus());
  };

  const submitDeckTyped = (expected: string, e: React.FormEvent) => {
    e.preventDefault();
    if (verdict !== null) {
      nextCard();
      return;
    }
    const res = checkLanguageAnswer(expected, answer);
    setVerdict(res);
    awardAnswer(res.ok, { almost: res.almost });
  };

  const roundProgress =
    roundCount > 0 && roundCount % 10 === 0 && lastGain && !lastGain.peeked && lastGain.xp > 0 ? 10 : roundCount % 10;

  return (
    <section className="panel lang-studio">
      <div className="panel-head">
        <div>
          <h2>Sprachen-Studio (Offline)</h2>
          <p className="muted small">
            Konjugationen, Artikel-Drills, Hören → Tippen &amp; Satzlücken direkt auf deinen Vokabel-Decks – 100 % offline.
          </p>
        </div>
        <div className="lang-hud">
          <span key={streak} className={`lang-streak-pill${streak > 0 ? ' hot' : ''}`} title="Aktuelle Serie richtiger Antworten">
            <IconFlame size={14} /> {streak} {streak === 1 ? 'Treffer' : 'Serie'}
          </span>
          {sessionXp > 0 && (
            <span className="lang-xp-pill" title="In dieser Runde gesammelte XP">
              <IconSparkle size={13} /> +{sessionXp} XP
            </span>
          )}
          {bestStreak >= 3 && (
            <span className="lang-best-pill" title="Längste Serie in dieser Sitzung">
              <IconTrophy size={13} /> {bestStreak}
            </span>
          )}
          <div className="seg compact" role="tablist" aria-label="Sprach-Modus">
            {(
              [
                ['verbs', 'Verben'],
                ['articles', 'Artikel'],
                ['listen', 'Hören'],
                ['cloze', 'Satzlücken'],
              ] as [StudioMode, string][]
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={mode === id}
                className={mode === id ? 'on' : ''}
                onClick={() => {
                  setMode(id);
                  resetPromptState();
                  setArtPicked(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="lang-round-bar" title="10er-Übungsrunde">
        <span className="muted small">Runde</span>
        <div className="lang-round-track" aria-hidden="true">
          <i style={{ width: `${(roundProgress / 10) * 100}%` }} />
        </div>
        <span className="muted small">{roundProgress} / 10</span>
      </div>

      {mode === 'verbs' && verb && tenseData && (
        <div className="lang-grid">
          <div className="lang-drill-card">
            <div className="row-gap between" style={{ flexWrap: 'wrap', marginBottom: 10 }}>
              <div className="chips">
                {(Object.keys(DRILL_LANG_LABEL) as DrillLang[]).map((l) => (
                  <button
                    key={l}
                    type="button"
                    className={`chip sm${lang === l ? ' on' : ''}`}
                    onClick={() => {
                      setLang(l);
                      setVerbIdx(0);
                      setPronounIdx(0);
                      resetPromptState();
                    }}
                  >
                    {DRILL_LANG_LABEL[l]}
                  </button>
                ))}
              </div>
              <select
                className="input sm"
                aria-label="Zeitform"
                value={activeTense}
                onChange={(e) => {
                  setTenseKey(e.target.value);
                  resetPromptState();
                }}
              >
                {tenseNames.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>

            <div className={`lang-prompt-box${verdict ? (verdict.ok ? ' is-ok' : ' is-bad') : ''}`}>
              {verdict?.ok && lastGain && !lastGain.peeked && lastGain.xp > 0 && (
                <span key={lastGain.id} className="lang-xp-float">
                  +{lastGain.xp} XP
                </span>
              )}
              <small className="muted">
                {verb.infinitive} ({verb.meaning}) · {activeTense}
              </small>
              <div className="lang-prompt-main">
                <span>{tenseData.pronouns[pIdx]}</span>
                <span className={`lang-blank${verdict ? (verdict.ok ? ' ok' : ' bad') : ''}`}>
                  {verdict ? verdict.expected : '_____'}
                </span>
              </div>
            </div>

            <form className="row-gap" onSubmit={submitVerb}>
              <input
                ref={inputRef}
                className="input grow"
                placeholder="Konjugierte Form eintippen …"
                value={answer}
                readOnly={verdict !== null}
                onChange={(e) => setAnswer(e.target.value)}
              />
              {!verdict ? (
                <>
                  <button type="submit" className="btn primary sm" disabled={!answer.trim()}>
                    <IconCheck size={14} /> Prüfen
                  </button>
                  <button type="button" className="btn outline sm" onClick={nextVerb}>
                    Überspringen →
                  </button>
                </>
              ) : (
                <button type="submit" className="btn primary sm">
                  Weiter →
                </button>
              )}
            </form>

            {verdict && (
              <div className={`lang-feedback ${verdict.ok ? 'ok' : 'bad'}`}>
                <div className="lang-feedback-copy">
                  <b>
                    {verdict.ok ? lastGain?.praise ?? 'Richtig!' : 'Noch nicht ganz'}
                    {lastGain?.note && <span className="lang-milestone-tag">{lastGain.note}</span>}
                  </b>
                  <p>
                    Lösung: {tenseData.pronouns[pIdx]} <b>{verdict.expected}</b>
                  </p>
                </div>
                {lang !== 'la' && (
                  <button
                    type="button"
                    className="btn outline sm"
                    onClick={() => speak(`${tenseData.pronouns[pIdx]} ${verdict.expected}`, undefined, { lang: lang as SpeechLang })}
                  >
                    <IconSpeaker size={14} /> Vorlesen
                  </button>
                )}
              </div>
            )}
          </div>

          <aside className="lang-table-card">
            <div className="row-gap between" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
              <div className="row-gap" style={{ gap: 6 }}>
                <b>
                  {verb.infinitive} ({activeTense})
                </b>
                <span className="muted small">
                  {solvedForVerb.length}/{tenseData.pronouns.length}
                </span>
              </div>
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => {
                  const next = !showTable;
                  setShowTable(next);
                  if (next && !verdict) setPeekedCurrent(true);
                }}
                title={showTable ? 'Lösungen wieder verdecken' : 'Alle Formen kurz nachschlagen (gibt in dieser Aufgabe keine XP)'}
              >
                {showTable ? <IconEyeOff size={14} /> : <IconEye size={14} />} {showTable ? 'Verdecken' : 'Spicken'}
              </button>
            </div>
            <div className="row-gap" style={{ marginBottom: 8, flexWrap: 'wrap' }}>
              {langVerbs.map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  className={`chip sm${verb.id === v.id ? ' on' : ''}`}
                  onClick={() => {
                    setVerbIdx(i);
                    setPronounIdx(0);
                    resetPromptState();
                  }}
                >
                  {v.infinitive}
                </button>
              ))}
            </div>
            <div className="lang-verb-bar" title={`${solvedForVerb.length} von ${tenseData.pronouns.length} Formen gemeistert`}>
              <i style={{ width: `${(solvedForVerb.length / Math.max(1, tenseData.pronouns.length)) * 100}%` }} />
            </div>
            <table className="lang-conj-table">
              <tbody>
                {tenseData.pronouns.map((pr, idx) => {
                  const isSolved = solvedForVerb.includes(idx);
                  const revealed = isSolved || showTable || (idx === pIdx && verdict !== null);
                  return (
                    <tr
                      key={pr}
                      className={`${idx === pIdx ? 'on ' : ''}${isSolved ? 'solved' : ''}`.trim()}
                      onClick={() => {
                        setPronounIdx(idx);
                        resetPromptState();
                        queueMicrotask(() => inputRef.current?.focus());
                      }}
                    >
                      <td className="muted">{pr}</td>
                      <td>
                        {revealed ? (
                          <span className="row-gap" style={{ gap: 5 }}>
                            {isSolved && <IconCheck size={13} />}
                            <b className={showTable && !isSolved && !(idx === pIdx && verdict !== null) ? 'muted' : ''}>
                              {tenseData.forms[idx]}
                            </b>
                          </span>
                        ) : (
                          <span className="lang-mask" aria-label="verdeckt">
                            ••••
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </aside>
        </div>
      )}

      {mode === 'articles' && curArticle && (
        <div className="lang-drill-card">
          <div className="chips" style={{ marginBottom: 12 }}>
            {(
              [
                ['all', 'Alle'],
                ['de', 'Deutsch (der/die/das)'],
                ['fr', 'Französisch (le/la)'],
                ['es', 'Spanisch (el/la)'],
                ['it', 'Italienisch (il/la/lo)'],
              ] as const
            ).map(([id, label]) => (
              <button
                key={id}
                type="button"
                className={`chip sm${artLang === id ? ' on' : ''}`}
                onClick={() => {
                  setArtLang(id);
                  setArtIdx(0);
                  setArtPicked(null);
                  setLastGain(null);
                }}
              >
                {label}
              </button>
            ))}
          </div>

          <div className={`lang-prompt-box${artPicked ? (artPicked === curArticle.article ? ' is-ok' : ' is-bad') : ''}`}>
            {artPicked === curArticle.article && lastGain && lastGain.xp > 0 && (
              <span key={lastGain.id} className="lang-xp-float">
                +{lastGain.xp} XP
              </span>
            )}
            <small className="muted">
              {curArticle.id.startsWith('deck-') ? 'Aus deinem Vokabel-Deck' : 'Grundwortschatz'}
              {curArticle.meaning ? ` · ${curArticle.meaning}` : ''}
            </small>
            <div className="lang-prompt-main">
              <span className={`lang-blank${artPicked ? (artPicked === curArticle.article ? ' ok' : ' bad') : ''}`}>
                {artPicked ? curArticle.article : '___'}
              </span>
              <span>{curArticle.noun}</span>
            </div>
          </div>

          <div className="lang-art-row">
            {curArticle.options.map((opt, idx) => {
              const isCorrect = !!artPicked && opt === curArticle.article;
              const isWrong = !!artPicked && artPicked === opt && opt !== curArticle.article;
              const isDim = !!artPicked && !isCorrect && !isWrong;
              return (
                <button
                  key={opt}
                  type="button"
                  disabled={!!artPicked}
                  className={`lang-art-btn${isCorrect ? ' is-correct' : ''}${isWrong ? ' is-wrong' : ''}${isDim ? ' is-dim' : ''}`}
                  onClick={() => pickArticle(opt)}
                >
                  <span className="lang-art-key">{idx + 1}</span>
                  <span>{opt}</span>
                  {isCorrect && <IconCheck size={15} />}
                  {isWrong && <IconClose size={15} />}
                </button>
              );
            })}
          </div>

          {artPicked && (
            <div className={`lang-feedback ${artPicked === curArticle.article ? 'ok' : 'bad'}`}>
              <div className="lang-feedback-copy">
                <b>
                  {artPicked === curArticle.article ? lastGain?.praise ?? 'Richtig!' : 'Knapp daneben'}
                  {lastGain?.note && <span className="lang-milestone-tag">{lastGain.note}</span>}
                </b>
                <p>
                  <b>
                    {curArticle.article} {curArticle.noun}
                  </b>
                  {curArticle.meaning ? ` — ${curArticle.meaning}` : ''}
                </p>
              </div>
              <div className="row-gap">
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => speak(`${curArticle.article} ${curArticle.noun}`, undefined, { lang: curArticle.lang })}
                >
                  <IconSpeaker size={14} /> Anhören
                </button>
                <button type="button" className="btn primary sm" onClick={nextArticle}>
                  Nächstes Wort →
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {(mode === 'listen' || mode === 'cloze') && (
        <div className="lang-drill-card">
          {!activeDecks.length || !curCard ? (
            <div className="empty-box">
              <b>Noch kein Deck vorhanden</b>
              <p className="muted small">Erstelle oder importiere zuerst ein Vokabel- oder Lern-Deck in der Bibliothek.</p>
            </div>
          ) : (
            <>
              <div className="row-gap between" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
                <select
                  className="input sm"
                  aria-label="Deck wählen"
                  value={selectedDeck?.id ?? ''}
                  onChange={(e) => {
                    setDeckId(e.target.value);
                    setCardIdx(0);
                    resetPromptState();
                  }}
                >
                  {activeDecks.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.cards.length})
                    </option>
                  ))}
                </select>
                <span className="muted small">
                  Karte {(cardIdx % (selectedDeck?.cards.length || 1)) + 1} / {selectedDeck?.cards.length}
                </span>
              </div>

              {mode === 'listen' ? (
                <>
                  <div className={`lang-prompt-box${verdict ? (verdict.ok ? ' is-ok' : ' is-bad') : ''}`}>
                    {verdict?.ok && lastGain && lastGain.xp > 0 && (
                      <span key={lastGain.id} className="lang-xp-float">
                        +{lastGain.xp} XP
                      </span>
                    )}
                    <small className="muted">Frage: {curFrontPlain}</small>
                    <div className="row-gap center" style={{ marginTop: 8 }}>
                      <button type="button" className="btn outline" onClick={() => speak(curBackPlain)}>
                        <IconPlay size={14} /> Antwort anhören
                      </button>
                    </div>
                  </div>
                  <form className="row-gap" onSubmit={(e) => submitDeckTyped(curBackPlain, e)}>
                    <input
                      ref={inputRef}
                      className="input grow"
                      placeholder="Gehörtes wortwörtlich eintippen …"
                      value={answer}
                      readOnly={verdict !== null}
                      onChange={(e) => setAnswer(e.target.value)}
                    />
                    {!verdict ? (
                      <>
                        <button type="submit" className="btn primary sm" disabled={!answer.trim()}>
                          Prüfen
                        </button>
                        <button type="button" className="btn outline sm" onClick={nextCard}>
                          <IconRefresh size={13} /> Überspringen
                        </button>
                      </>
                    ) : (
                      <button type="submit" className="btn primary sm">
                        Weiter →
                      </button>
                    )}
                  </form>
                </>
              ) : clozeItem ? (
                <>
                  <div className={`lang-prompt-box${verdict ? (verdict.ok ? ' is-ok' : ' is-bad') : ''}`}>
                    {verdict?.ok && lastGain && lastGain.xp > 0 && (
                      <span key={lastGain.id} className="lang-xp-float">
                        +{lastGain.xp} XP
                      </span>
                    )}
                    <small className="muted">Hinweis: {clozeItem.hint}</small>
                    <p style={{ fontSize: 16, fontWeight: 600, marginTop: 6 }}>{clozeItem.prompt}</p>
                  </div>
                  <form className="row-gap" onSubmit={(e) => submitDeckTyped(clozeItem.answer, e)}>
                    <input
                      ref={inputRef}
                      className="input grow"
                      placeholder="Fehlendes Wort einsetzen …"
                      value={answer}
                      readOnly={verdict !== null}
                      onChange={(e) => setAnswer(e.target.value)}
                    />
                    {!verdict ? (
                      <>
                        <button type="submit" className="btn primary sm" disabled={!answer.trim()}>
                          Prüfen
                        </button>
                        <button type="button" className="btn outline sm" onClick={nextCard}>
                          <IconRefresh size={13} /> Überspringen
                        </button>
                      </>
                    ) : (
                      <button type="submit" className="btn primary sm">
                        Weiter →
                      </button>
                    )}
                  </form>
                </>
              ) : (
                <div className="row-gap between">
                  <p className="muted small">Für diese Karte gibt es kein Wort mit ≥ 4 Buchstaben – springe weiter.</p>
                  <button type="button" className="btn outline sm" onClick={nextCard}>
                    Nächste Karte →
                  </button>
                </div>
              )}

              {verdict && (
                <div className={`lang-feedback ${verdict.ok ? 'ok' : 'bad'}`}>
                  <div className="lang-feedback-copy">
                    <b>
                      {verdict.ok ? lastGain?.praise ?? 'Exakt richtig!' : 'Nicht ganz'}
                      {lastGain?.note && <span className="lang-milestone-tag">{lastGain.note}</span>}
                    </b>
                    <p>
                      Erwartet: <b>{verdict.expected}</b>
                    </p>
                  </div>
                  <button type="button" className="btn outline sm" onClick={() => speak(verdict.expected)}>
                    <IconSpeaker size={14} /> Anhören
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </section>
  );
}
