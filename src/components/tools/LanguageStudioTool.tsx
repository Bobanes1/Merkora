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
import { detectSpeechLang, type SpeechLang } from '../../lib/speechLang';
import { getExtraDialogs } from '../../lib/contentPacks';
import {
  evaluateDialogTurn,
  LANGUAGE_DIALOGS,
  type DialogTurnEvaluation,
  type LanguageDialogScenario,
} from '../../lib/languageDialogs';
import { useInstalledPacks } from '../../lib/packHooks';
import { useVoiceInput } from '../../lib/voiceInput';
import { addXp, useData } from '../../lib/store';
import { playUi } from '../../lib/uiSound';
import {
  IconCheck,
  IconClose,
  IconDoc,
  IconEye,
  IconEyeOff,
  IconFlame,
  IconMic,
  IconPlay,
  IconRefresh,
  IconSparkle,
  IconSpeaker,
  IconTrophy,
} from '../Icons';
import { EmptyState } from '../EmptyState';
import { ReferenceDrawer } from '../ReferenceDrawer';
import { SaveCardButton } from '../SaveCardButton';

type StudioMode = 'verbs' | 'articles' | 'listen' | 'cloze' | 'dialog';
type DialogLogItem = { who: 'partner' | 'user'; text: string; speaker?: string; eval?: DialogTurnEvaluation };
type DialogLang = LanguageDialogScenario['lang'];
type RewardGain = { id: number; xp: number; praise: string; note?: string; peeked?: boolean };

export type LanguageStudioSourceVocab = {
  term: string;
  meaning: string;
  example?: string;
  pos?: string;
};

export type LanguageStudioToolProps = {
  compact?: boolean;
  initialMode?: string;
  initialLang?: string;
  sourceVocab?: LanguageStudioSourceVocab[];
  sourceTitle?: string;
};

type DrillCardItem = { id: string; front: string; back: string; clozeBack?: string };
type DrillSource = {
  id: string;
  kind: 'vocab' | 'skill' | 'deck';
  label: string;
  langHint?: SpeechLang;
  cards: DrillCardItem[];
};

const PRAISES = ['Perfekt!', 'Sitzt!', 'Genau richtig!', 'Stark!', 'Läuft!'];

function parseStudioMode(raw?: string): StudioMode | undefined {
  if (!raw) return undefined;
  const k = raw.trim().toLowerCase();
  if (k === 'verbs' || k === 'articles' || k === 'listen' || k === 'cloze' || k === 'dialog') return k;
  return undefined;
}

function parseDrillLang(raw?: string): DrillLang | undefined {
  if (!raw) return undefined;
  const k = raw.trim().toLowerCase().slice(0, 2);
  if (k === 'en' || k === 'fr' || k === 'es' || k === 'it' || k === 'la') return k;
  return undefined;
}

function parseArtLang(raw?: string): 'all' | 'de' | 'fr' | 'es' | 'it' | undefined {
  if (!raw) return undefined;
  const k = raw.trim().toLowerCase().slice(0, 2);
  if (k === 'de' || k === 'fr' || k === 'es' || k === 'it') return k;
  return undefined;
}

function parseDialogLang(raw?: string): DialogLang | undefined {
  if (!raw) return undefined;
  const k = raw.trim().toLowerCase().slice(0, 2);
  if (k === 'en' || k === 'fr' || k === 'es' || k === 'it') return k;
  return undefined;
}

function parseSpeechHint(raw?: string): SpeechLang | undefined {
  if (!raw) return undefined;
  const k = raw.trim().toLowerCase().slice(0, 2);
  if (k === 'de' || k === 'en' || k === 'fr' || k === 'es' || k === 'it') return k;
  return undefined;
}

/**
 * Offline Language & Grammar Studio:
 * Conjugation drills, Article/Gender training, Hear -> Type (Piper/OS TTS), and Sentence Cloze on user decks & language skills.
 */
export function LanguageStudioTool({
  compact = false,
  initialMode,
  initialLang,
  sourceVocab,
  sourceTitle,
}: LanguageStudioToolProps = {}) {
  const data = useData();
  const [mode, setMode] = useState<StudioMode>(() => parseStudioMode(initialMode) ?? (sourceVocab?.length ? 'listen' : 'verbs'));
  const [lang, setLang] = useState<DrillLang>(() => parseDrillLang(initialLang) ?? 'fr');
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
  const [artLang, setArtLang] = useState<'all' | 'de' | 'fr' | 'es' | 'it'>(() => parseArtLang(initialLang) ?? 'all');
  const [artIdx, setArtIdx] = useState(0);
  const [artPicked, setArtPicked] = useState<string | null>(null);

  // Unified Drill Sources: explicit `sourceVocab` + active language skills + user decks
  const activeDecks = useMemo(() => data.decks.filter((d) => !d.archived && d.cards.length > 0), [data.decks]);
  const skillSources = useMemo<DrillSource[]>(() => {
    const out: DrillSource[] = [];
    for (const sk of data.skills ?? []) {
      if (sk.status !== 'active') continue;
      if (sk.domain !== 'language' && !sk.targetLang) continue;
      const seen = new Set<string>();
      const cards: DrillCardItem[] = [];
      for (const st of sk.stages ?? []) {
        for (const les of st.lessons ?? []) {
          for (const v of les.set?.vocab ?? []) {
            const key = v.term.trim().toLowerCase();
            if (!key || seen.has(key)) continue;
            seen.add(key);
            cards.push({
              id: `sv-${sk.id}-${cards.length}`,
              front: v.translation,
              back: v.term,
              ...(v.example ? { clozeBack: v.example } : {}),
            });
          }
        }
      }
      if (cards.length > 0) {
        out.push({
          id: `skill:${sk.id}`,
          kind: 'skill',
          label: sk.title,
          langHint: sk.targetLang,
          cards,
        });
      }
    }
    return out;
  }, [data.skills]);

  const propVocabSource = useMemo<DrillSource | null>(() => {
    if (!sourceVocab?.length) return null;
    const cards: DrillCardItem[] = sourceVocab
      .filter((v) => v.term?.trim() && v.meaning?.trim())
      .map((v, idx) => ({
        id: `pv-${idx}`,
        front: v.pos ? `${v.meaning.trim()} (${v.pos.trim()})` : v.meaning.trim(),
        back: v.term.trim(),
        ...(v.example?.trim() ? { clozeBack: v.example.trim() } : {}),
      }));
    if (!cards.length) return null;
    return {
      id: '__prop_vocab__',
      kind: 'vocab',
      label: sourceTitle?.trim() || 'Aktuelle Lektion',
      langHint: parseSpeechHint(initialLang),
      cards,
    };
  }, [sourceVocab, sourceTitle, initialLang]);

  const deckSources = useMemo<DrillSource[]>(
    () =>
      activeDecks.map((d) => ({
        id: d.id,
        kind: 'deck',
        label: d.name,
        cards: d.cards.map((c) => ({ id: c.id, front: c.front, back: c.back })),
      })),
    [activeDecks],
  );

  const allSources = useMemo<DrillSource[]>(
    () => [...(propVocabSource ? [propVocabSource] : []), ...skillSources, ...deckSources],
    [propVocabSource, skillSources, deckSources],
  );

  const [sourceId, setSourceId] = useState(() => allSources[0]?.id ?? '');
  const selectedSource = allSources.find((s) => s.id === sourceId) ?? allSources[0];
  const [cardIdx, setCardIdx] = useState(0);

  // Spoken Everyday Dialogs (Paket D + Add-on Packs)
  const installedPacks = useInstalledPacks();
  const hasDict = installedPacks.includes('pack-dict-core');
  const [dictOpen, setDictOpen] = useState(false);
  const allDialogs = useMemo(() => [...LANGUAGE_DIALOGS, ...getExtraDialogs(installedPacks)], [installedPacks]);
  const [dlgLang, setDlgLang] = useState<DialogLang>(() => parseDialogLang(initialLang) ?? 'en');

  // Sync external props
  useEffect(() => {
    const m = parseStudioMode(initialMode);
    if (m) setMode(m);
  }, [initialMode]);

  useEffect(() => {
    const dl = parseDrillLang(initialLang);
    if (dl) setLang(dl);
    const al = parseArtLang(initialLang);
    if (al) setArtLang(al);
    const dgl = parseDialogLang(initialLang);
    if (dgl) setDlgLang(dgl);
  }, [initialLang]);

  useEffect(() => {
    if (propVocabSource) {
      setSourceId(propVocabSource.id);
      setCardIdx(0);
    }
  }, [propVocabSource]);
  const langDialogs = useMemo(() => allDialogs.filter((d) => d.lang === dlgLang), [allDialogs, dlgLang]);
  const [dlgId, setDlgId] = useState(() => LANGUAGE_DIALOGS[0]?.id ?? '');
  const activeDialog = useMemo(
    () => langDialogs.find((d) => d.id === dlgId) ?? langDialogs[0],
    [langDialogs, dlgId],
  );
  const [dlgTurnIdx, setDlgTurnIdx] = useState(0);
  const [dlgInput, setDlgInput] = useState('');
  const [dlgShowTr, setDlgShowTr] = useState(false);
  const [dlgShowSample, setDlgShowSample] = useState(false);
  const [dlgEval, setDlgEval] = useState<DialogTurnEvaluation | null>(null);
  const [dlgLog, setDlgLog] = useState<DialogLogItem[]>([]);
  const [dlgDone, setDlgDone] = useState(false);
  const dlgTurn = activeDialog?.turns[dlgTurnIdx];

  const voice = useVoiceInput({
    lang: dlgLang as SpeechLang,
    onFinal: (spoken) => {
      setDlgInput((prev) => (prev ? `${prev} ${spoken}` : spoken));
    },
  });

  const startDialogScenario = (scId: string) => {
    voice.stop();
    setDlgId(scId);
    setDlgTurnIdx(0);
    setDlgInput('');
    setDlgShowTr(false);
    setDlgShowSample(false);
    setDlgEval(null);
    setDlgLog([]);
    setDlgDone(false);
  };

  const submitDialogReply = (replyText: string) => {
    if (!dlgTurn || !activeDialog || !replyText.trim()) return;
    voice.stop();
    const res = evaluateDialogTurn(replyText, dlgTurn);
    setDlgEval(res);
    if (res.tier !== 'retry') {
      setDlgLog((prev) => [
        ...prev,
        { who: 'partner', speaker: dlgTurn.speaker, text: dlgTurn.promptText },
        { who: 'user', text: replyText.trim(), eval: res },
      ]);
      const isLast = dlgTurnIdx + 1 >= activeDialog.turns.length;
      awardAnswer(true, {
        almost: res.tier === 'good',
        bonusXp: isLast ? 20 : 0,
        bonusNote: isLast ? 'Alltags-Dialog komplett gemeistert! +20 XP' : undefined,
      });
      if (isLast) {
        setDlgDone(true);
      } else {
        setDlgTurnIdx((i) => i + 1);
        setDlgInput('');
        setDlgShowTr(false);
        setDlgShowSample(false);
      }
    } else {
      playUi('wrong');
    }
  };

  const langVerbs = useMemo(() => VERB_BANK.filter((v) => v.lang === lang), [lang]);
  const verb = langVerbs[verbIdx % Math.max(1, langVerbs.length)];
  const tenseNames = verb ? Object.keys(verb.tenses) : [];
  const activeTense = tenseNames.includes(tenseKey) ? tenseKey : tenseNames[0];
  const tenseData = verb && activeTense ? verb.tenses[activeTense] : null;
  const pIdx = tenseData ? pronounIdx % tenseData.pronouns.length : 0;
  const verbKey = verb && activeTense ? `${verb.id}:${activeTense}` : '';
  const solvedForVerb = verbKey ? solvedMap[verbKey] ?? [] : [];

  const deckArticles = useMemo(
    () => (selectedSource ? extractArticleItemsFromDeck(selectedSource.cards) : []),
    [selectedSource],
  );
  const articlePool: ArticleItem[] = useMemo(() => {
    const base = artLang === 'all' ? ARTICLE_BANK : ARTICLE_BANK.filter((a) => a.lang === artLang);
    const merged = [...deckArticles, ...base];
    return merged.length ? merged : ARTICLE_BANK;
  }, [artLang, deckArticles]);
  const curArticle = articlePool[artIdx % articlePool.length];

  const deckLangHint: SpeechLang = useMemo(() => {
    if (selectedSource?.langHint) return selectedSource.langHint;
    const title = (selectedSource?.label ?? '').toLowerCase();
    if (/span|españ|espanol/.test(title)) return 'es';
    if (/franz|fran[cç]/.test(title)) return 'fr';
    if (/engl/.test(title)) return 'en';
    if (/ital/.test(title)) return 'it';
    return parseSpeechHint(initialLang) ?? 'de';
  }, [selectedSource?.langHint, selectedSource?.label, initialLang]);
  const curCard = selectedSource ? selectedSource.cards[cardIdx % selectedSource.cards.length] : undefined;
  const curFrontPlain = curCard ? htmlToText(curCard.front) : '';
  const curBackPlain = curCard ? htmlToText(curCard.back) : '';
  const clozeItem = useMemo(
    () => (curCard ? buildClozeDrillFromCard(curCard.front, curCard.clozeBack || curCard.back) : null),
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

  const inner = (
    <>
      <div className="panel-head">
        {!compact && (
          <div>
            <h2>Sprachen-Studio (Offline)</h2>
            <p className="muted small">
              Konjugationen, Artikel-Drills, Hören → Tippen &amp; Satzlücken direkt auf deinen Vokabel-Decks &amp; Sprach-Skills – 100 % offline.
            </p>
          </div>
        )}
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
          {hasDict && (
            <button type="button" className="btn outline sm" onClick={() => setDictOpen(true)}>
              <IconDoc size={13} /> Wörterbuch
            </button>
          )}
          <div className="seg compact" role="tablist" aria-label="Sprach-Modus">
            {(
              [
                ['verbs', 'Verben'],
                ['articles', 'Artikel'],
                ['listen', 'Hören'],
                ['cloze', 'Satzlücken'],
                ['dialog', 'Sprechen & Dialog'],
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
                <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                  <SaveCardButton
                    compact
                    front={`${DRILL_LANG_LABEL[lang]} (${activeTense}): ${tenseData.pronouns[pIdx]} _____ (${verb.infinitive} – ${verb.meaning})`}
                    back={`${tenseData.pronouns[pIdx]} **${verdict.expected}**`}
                  />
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
              <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                <SaveCardButton
                  compact
                  front={`Artikel: ___ ${curArticle.noun}${curArticle.meaning ? ` (${curArticle.meaning})` : ''}`}
                  back={`**${curArticle.article} ${curArticle.noun}**${curArticle.meaning ? ` — ${curArticle.meaning}` : ''}`}
                />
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
          {!allSources.length || !curCard ? (
            <EmptyState
              icon={<IconDoc size={22} />}
              title="Noch kein Deck oder Sprach-Skill vorhanden"
              text="Erstelle oder importiere ein Vokabel-Deck in der Bibliothek oder starte einen Sprach-Skill mit Vokabeln."
            />
          ) : (
            <>
              <div className="row-gap between" style={{ marginBottom: 12, flexWrap: 'wrap' }}>
                <select
                  className="input sm"
                  aria-label="Vokabel-Quelle wählen"
                  value={selectedSource?.id ?? ''}
                  onChange={(e) => {
                    setSourceId(e.target.value);
                    setCardIdx(0);
                    resetPromptState();
                  }}
                >
                  {propVocabSource && (
                    <optgroup label="Aktuelle Lektion">
                      <option value={propVocabSource.id}>
                        {propVocabSource.label} ({propVocabSource.cards.length})
                      </option>
                    </optgroup>
                  )}
                  {skillSources.length > 0 && (
                    <optgroup label="Sprach-Skills">
                      {skillSources.map((s) => (
                        <option key={s.id} value={s.id}>
                          Skill: {s.label} ({s.cards.length})
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {deckSources.length > 0 && (
                    <optgroup label="Kartendecks">
                      {deckSources.map((d) => (
                        <option key={d.id} value={d.id}>
                          {d.label} ({d.cards.length})
                        </option>
                      ))}
                    </optgroup>
                  )}
                </select>
                <span className="muted small">
                  {selectedSource?.kind === 'deck' ? 'Karte' : 'Vokabel'}{' '}
                  {(cardIdx % (selectedSource?.cards.length || 1)) + 1} / {selectedSource?.cards.length}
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
                      <button
                        type="button"
                        className="btn outline"
                        onClick={() => speak(curBackPlain, undefined, { lang: detectSpeechLang(curBackPlain, deckLangHint) })}
                      >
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
                  <div className="row-gap" style={{ flexWrap: 'wrap' }}>
                    <SaveCardButton
                      compact
                      front={mode === 'cloze' && clozeItem ? clozeItem.prompt : curFrontPlain}
                      back={verdict.expected}
                      hint={mode === 'cloze' && clozeItem ? clozeItem.hint : undefined}
                    />
                    <button
                      type="button"
                      className="btn outline sm"
                      onClick={() => speak(verdict.expected, undefined, { lang: detectSpeechLang(verdict.expected, deckLangHint) })}
                    >
                      <IconSpeaker size={14} /> Anhören
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      )}

      {mode === 'dialog' && (
        <div className="lang-dlg-wrap">
          <div className="lang-dlg-bar">
            <div className="chips" role="tablist" aria-label="Dialog-Sprache">
              {(['en', 'fr', 'es', 'it'] as DialogLang[]).map((dl) => (
                <button
                  key={dl}
                  type="button"
                  className={`chip sm${dlgLang === dl ? ' on' : ''}`}
                  onClick={() => {
                    voice.stop();
                    setDlgLang(dl);
                    const first = allDialogs.find((d) => d.lang === dl);
                    if (first) startDialogScenario(first.id);
                  }}
                >
                  {DRILL_LANG_LABEL[dl]}
                </button>
              ))}
            </div>
            <div className="lang-dlg-scenarios">
              {langDialogs.map((sc) => (
                <button
                  key={sc.id}
                  type="button"
                  className={`lang-dlg-sc ${activeDialog?.id === sc.id ? 'on' : ''}`}
                  onClick={() => startDialogScenario(sc.id)}
                >
                  <span className="lang-dlg-lvl">{sc.level}</span>
                  <b>{sc.title}</b>
                </button>
              ))}
            </div>
          </div>

          {activeDialog && (
            <div className="lang-dlg-stage">
              <div className="lang-dlg-head">
                <div>
                  <b>{activeDialog.title}</b>
                  <p className="small muted">{activeDialog.situation}</p>
                </div>
                <span className="lang-dlg-prog">
                  {dlgDone ? `${activeDialog.turns.length}/${activeDialog.turns.length} ✓` : `Zug ${dlgTurnIdx + 1} / ${activeDialog.turns.length}`}
                </span>
              </div>

              <div className="lang-dlg-chat">
                {dlgLog.map((item, idx) => (
                  <div key={idx} className={`lang-dlg-msg ${item.who}`}>
                    <small>{item.who === 'partner' ? item.speaker : 'Du'}</small>
                    <p>{item.text}</p>
                    {item.eval && <span className={`lang-dlg-tier ${item.eval.tier}`}>{item.eval.feedback}</span>}
                  </div>
                ))}

                {!dlgDone && dlgTurn && (
                  <div className="lang-dlg-msg partner active">
                    <div className="lang-dlg-msg-top">
                      <small>{dlgTurn.speaker}</small>
                      <div className="lang-dlg-msg-acts">
                        <button
                          type="button"
                          className="btn outline sm"
                          onClick={() => speak(dlgTurn.promptText, undefined, { lang: dlgLang as SpeechLang })}
                        >
                          <IconSpeaker size={13} /> Anhören
                        </button>
                        <button type="button" className="btn ghost sm" onClick={() => setDlgShowTr((v) => !v)}>
                          {dlgShowTr ? <IconEyeOff size={13} /> : <IconEye size={13} />} Übersetzung
                        </button>
                      </div>
                    </div>
                    <p className="lang-dlg-prompt">{dlgTurn.promptText}</p>
                    {dlgShowTr && <small className="lang-dlg-tr">{dlgTurn.translation}</small>}
                    <div className="lang-dlg-goal">
                      <b>Deine Aufgabe:</b> {dlgTurn.userGoal}
                    </div>
                  </div>
                )}
              </div>

              {dlgDone ? (
                <div className="lang-dlg-complete">
                  <div>
                    <b>Dialog erfolgreich gemeistert!</b>
                    <p className="small muted">Alle {activeDialog.turns.length} Gesprächszüge souverän beantwortet (+20 Bonus-XP).</p>
                  </div>
                  <button type="button" className="btn" onClick={() => startDialogScenario(activeDialog.id)}>
                    <IconRefresh size={14} /> Nochmal üben
                  </button>
                </div>
              ) : dlgTurn ? (
                <div className="lang-dlg-compose">
                  <div className="lang-dlg-chips">
                    {dlgTurn.starterChips.map((chip) => (
                      <button key={chip} type="button" className="lang-dlg-chip" onClick={() => setDlgInput(chip)}>
                        {chip}
                      </button>
                    ))}
                  </div>

                  <form
                    className="lang-dlg-form"
                    onSubmit={(e) => {
                      e.preventDefault();
                      submitDialogReply(dlgInput);
                    }}
                  >
                    <button
                      type="button"
                      className={`lang-dlg-mic ${voice.listening ? 'listening' : ''}`}
                      disabled={!voice.supported}
                      title={voice.supported ? 'Per Mikrofon einsprechen' : 'Spracheingabe in diesem Browser nicht verfügbar'}
                      onClick={() => voice.toggle()}
                    >
                      {voice.listening ? (
                        '● Aufnahme…'
                      ) : (
                        <>
                          <IconMic size={14} /> Sprechen
                        </>
                      )}
                    </button>
                    <input
                      className="input grow"
                      placeholder={voice.listening ? (voice.interim || 'Ich höre zu…') : 'Antwort sprechen oder eintippen…'}
                      value={dlgInput}
                      onChange={(e) => setDlgInput(e.target.value)}
                    />
                    <button type="submit" className="btn" disabled={!dlgInput.trim()}>
                      <IconCheck size={14} /> Senden
                    </button>
                  </form>

                  {voice.error && <small className="muted">{voice.error}</small>}

                  <div className="lang-dlg-helpers">
                    <button type="button" className="btn ghost sm" onClick={() => setDlgShowSample((v) => !v)}>
                      {dlgShowSample ? 'Musterantwort ausblenden' : 'Musterantwort zeigen'}
                    </button>
                    {dlgShowSample && <span className="small">Muster: <b>{dlgTurn.sampleAnswer}</b></span>}
                    <SaveCardButton
                      compact
                      front={`${activeDialog.title}: „${dlgTurn.promptText}“ (${dlgTurn.userGoal})`}
                      back={dlgTurn.sampleAnswer}
                      hint={dlgTurn.translation}
                    />
                  </div>

                  {dlgEval && dlgEval.tier === 'retry' && (
                    <div className="lang-feedback bad">
                      <div className="lang-feedback-copy">
                        <b>Noch nicht ganz</b>
                        <p>{dlgEval.feedback}</p>
                      </div>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          )}
        </div>
      )}
      {hasDict && <ReferenceDrawer open={dictOpen} initialTab="dict" onClose={() => setDictOpen(false)} />}
    </>
  );

  return compact ? <div className="lang-studio embedded">{inner}</div> : <section className="panel lang-studio">{inner}</section>;
}
