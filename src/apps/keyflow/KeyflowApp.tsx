/**
 * Keyflow Studio – Standalone 10-Finger Typing, Code Sprint & Keyboard Heatmap App (/keyflow).
 * Isolated from Merkora core (`keyflow.v1` in localStorage).
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useGoBack } from '../../lib/navHistory';
import { IconCheck, IconClose, IconPlay, IconRefresh } from '../../components/Icons';
import { KeyflowLogo } from '../../components/StudioLogos';
import { setFullscreen } from '../../lib/desktop';
import { KeyboardVisual } from './KeyboardVisual';
import {
  buildWeaknessDrill,
  CODE_SNIPPETS,
  computeTypingStats,
  KEYFLOW_LESSONS,
  KEYFLOW_STAGES,
  scoreLessonStars,
  SPEED_TEXTS,
  type CodeSnippet,
} from './keyflowEngine';
import {
  recordKeyflowLesson,
  recordKeyflowRun,
  updateKeyflowSettings,
  useKeyflowStore,
  type KeyStatEntry,
} from './keyflowStore';
import './keyflow.css';

type StudioTab = 'learn' | 'speed' | 'code' | 'heatmap';

const TABS: { id: StudioTab; label: string }[] = [
  { id: 'learn', label: 'Lernen' },
  { id: 'speed', label: 'Speed-Test' },
  { id: 'code', label: 'Code-Sprint' },
  { id: 'heatmap', label: 'Heatmap & Statistik' },
];

let clickCtx: AudioContext | null = null;
function playKeySound(ok: boolean) {
  try {
    if (typeof window === 'undefined') return;
    const AC = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AC) return;
    if (!clickCtx) clickCtx = new AC();
    if (clickCtx.state === 'suspended') void clickCtx.resume();
    const o = clickCtx.createOscillator();
    const g = clickCtx.createGain();
    o.type = ok ? 'triangle' : 'sawtooth';
    o.frequency.value = ok ? 560 : 190;
    const t = clickCtx.currentTime;
    g.gain.setValueAtTime(ok ? 0.04 : 0.07, t);
    g.gain.exponentialRampToValueAtTime(0.0005, t + 0.035);
    o.connect(g).connect(clickCtx.destination);
    o.start(t);
    o.stop(t + 0.04);
  } catch {
    /* ignore */
  }
}

export default function KeyflowApp() {
  const goBack = useGoBack('/tools');
  const state = useKeyflowStore();
  const { settings } = state;

  const [tab, setTab] = useState<StudioTab>('learn');
  const [isFs, setIsFs] = useState(() => Boolean(typeof document !== 'undefined' && document.fullscreenElement));

  // Learning path state
  const [pathView, setPathView] = useState<'tree' | 'practice'>('tree');
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    const next = KEYFLOW_LESSONS.find((l) => !(state.lessonStars[l.id] > 0));
    return (next ?? KEYFLOW_LESSONS[0]).id;
  });

  // Speed & Code state
  const [speedSec, setSpeedSec] = useState<30 | 60 | 120>(60);
  const [speedTextId, setSpeedTextId] = useState(SPEED_TEXTS[0].id);
  const [customText, setCustomText] = useState('');
  const [codeLang, setCodeLang] = useState<'Alle' | CodeSnippet['lang']>('Alle');
  const [codeId, setCodeId] = useState(CODE_SNIPPETS[0].id);
  const [customDrill, setCustomDrill] = useState<string | null>(null);

  // Active typing run state
  const [typed, setTyped] = useState('');
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [rawMistakes, setRawMistakes] = useState(0);
  const [lastErrChar, setLastErrChar] = useState('');
  const [finishedResult, setFinishedResult] = useState<{
    wpm: number;
    acc: number;
    stars?: number;
  } | null>(null);
  const keyTalliesRef = useRef<Record<string, KeyStatEntry>>({});
  const hiddenInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    document.title = 'Keyflow Studio – 10-Finger & Code-Tastatur';
    const onFs = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => document.removeEventListener('fullscreenchange', onFs);
  }, []);

  const toggleFullscreen = async () => {
    const next = !document.fullscreenElement;
    setIsFs(next);
    await setFullscreen(next);
  };

  const exitApp = async () => {
    await setFullscreen(false);
    goBack();
  };

  const lesson = useMemo(
    () => KEYFLOW_LESSONS.find((l) => l.id === activeLessonId) ?? KEYFLOW_LESSONS[0],
    [activeLessonId],
  );
  const filteredSnippets = useMemo(
    () => (codeLang === 'Alle' ? CODE_SNIPPETS : CODE_SNIPPETS.filter((s) => s.lang === codeLang)),
    [codeLang],
  );
  const snippet = useMemo(
    () => filteredSnippets.find((s) => s.id === codeId) ?? filteredSnippets[0] ?? CODE_SNIPPETS[0],
    [filteredSnippets, codeId],
  );

  const activeTarget = useMemo(() => {
    if (customDrill !== null) return customDrill;
    if (tab === 'learn') return lesson.text;
    if (tab === 'speed') {
      if (customText.trim().length >= 8) return customText.trim();
      return (SPEED_TEXTS.find((t) => t.id === speedTextId) ?? SPEED_TEXTS[0]).text;
    }
    if (tab === 'code') return snippet.code;
    return '';
  }, [customDrill, tab, lesson.text, customText, speedTextId, snippet.code]);

  const resetRun = useCallback(() => {
    setTyped('');
    setStartedAt(null);
    setRawMistakes(0);
    setLastErrChar('');
    setFinishedResult(null);
    keyTalliesRef.current = {};
    window.setTimeout(() => hiddenInputRef.current?.focus(), 40);
  }, []);

  useEffect(() => {
    resetRun();
  }, [tab, activeLessonId, speedTextId, speedSec, codeId, customDrill, resetRun]);

  // Live clock while typing
  useEffect(() => {
    if (!startedAt || finishedResult) return;
    const t = window.setInterval(() => setNowMs(Date.now()), 250);
    return () => window.clearInterval(t);
  }, [startedAt, finishedResult]);

  const finishRun = useCallback(
    (finalTyped: string, endNow: number, startMs: number, mistakes: number) => {
      const stats = computeTypingStats(activeTarget, finalTyped, Math.max(1000, endNow - startMs), mistakes);
      recordKeyflowRun(stats.netWpm, stats.accuracyPct, finalTyped.length, keyTalliesRef.current);
      if (tab === 'learn' && customDrill === null) {
        const stars = scoreLessonStars(stats.netWpm, stats.accuracyPct, lesson.targetWpm, lesson.minAcc);
        recordKeyflowLesson(lesson.id, stars);
        setFinishedResult({ wpm: stats.netWpm, acc: stats.accuracyPct, stars });
      } else {
        setFinishedResult({ wpm: stats.netWpm, acc: stats.accuracyPct });
      }
    },
    [activeTarget, customDrill, lesson, tab],
  );

  // Speed-Test countdown expiration
  useEffect(() => {
    if (tab !== 'speed' || !startedAt || finishedResult) return;
    const elapsedSec = (nowMs - startedAt) / 1000;
    if (elapsedSec >= speedSec) {
      finishRun(typed, nowMs, startedAt, rawMistakes);
    }
  }, [tab, startedAt, finishedResult, nowMs, speedSec, typed, rawMistakes, finishRun]);

  const processChar = useCallback(
    (ch: string) => {
      if (!activeTarget || finishedResult) return;
      const tStart = startedAt ?? Date.now();
      if (!startedAt) {
        setStartedAt(tStart);
        setNowMs(tStart);
      }

      const idx = typed.length;
      const expected = activeTarget[idx];
      if (!expected) return;

      const tallyKey = expected.toLowerCase();
      const curTally = keyTalliesRef.current[tallyKey] ?? { hits: 0, miss: 0 };
      const ok = ch === expected;
      keyTalliesRef.current[tallyKey] = {
        hits: curTally.hits + (ok ? 1 : 0),
        miss: curTally.miss + (ok ? 0 : 1),
      };

      if (settings.soundOn) playKeySound(ok);

      if (!ok) {
        setRawMistakes((m) => m + 1);
        setLastErrChar(expected);
        window.setTimeout(() => setLastErrChar(''), 260);
      }

      const nextTyped = typed + ch;
      setTyped(nextTyped);

      if (nextTyped.length >= activeTarget.length) {
        finishRun(nextTyped, Date.now(), tStart, rawMistakes + (ok ? 0 : 1));
      }
    },
    [activeTarget, finishedResult, startedAt, typed, settings.soundOn, rawMistakes, finishRun],
  );

  const handleBackspace = useCallback(() => {
    if (finishedResult || !typed.length) return;
    setTyped((prev) => prev.slice(0, -1));
  }, [finishedResult, typed.length]);

  const isTypingActive =
    (tab === 'learn' && pathView === 'practice') || tab === 'speed' || tab === 'code';

  useEffect(() => {
    if (!isTypingActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const ae = document.activeElement as HTMLElement | null;
      if (ae && ae !== hiddenInputRef.current && (ae.tagName === 'TEXTAREA' || ae.tagName === 'INPUT' || ae.tagName === 'SELECT')) {
        return;
      }
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.key === 'Backspace') {
        e.preventDefault();
        handleBackspace();
        return;
      }
      if (e.key === 'Tab') return;
      if (e.key.length === 1) {
        e.preventDefault();
        processChar(e.key);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isTypingActive, handleBackspace, processChar]);

  const liveStats = useMemo(
    () =>
      computeTypingStats(
        activeTarget,
        typed,
        startedAt ? Math.max(800, nowMs - startedAt) : 1000,
        rawMistakes,
      ),
    [activeTarget, typed, startedAt, nowMs, rawMistakes],
  );

  const completedLessons = Object.values(state.lessonStars).filter((s) => s > 0).length;
  const totalStars = Object.values(state.lessonStars).reduce((a, b) => a + b, 0);
  const weakKeysSorted = useMemo(
    () =>
      Object.entries(state.keyStats)
        .filter(([, v]) => v.hits + v.miss >= 3)
        .map(([k, v]) => ({
          key: k,
          errPct: Math.round((v.miss / (v.hits + v.miss)) * 100),
          miss: v.miss,
          total: v.hits + v.miss,
        }))
        .sort((a, b) => b.errPct - a.errPct || b.miss - a.miss)
        .slice(0, 6),
    [state.keyStats],
  );

  const renderTypingStage = (headerLeft: React.ReactNode) => {
    const nextChar = activeTarget[typed.length] ?? '';
    const pct = activeTarget.length ? Math.round((typed.length / activeTarget.length) * 100) : 0;
    const timeRemain = tab === 'speed' && startedAt ? Math.max(0, Math.ceil(speedSec - (nowMs - startedAt) / 1000)) : speedSec;

    return (
      <div className="kf-stage-wrap" onClick={() => hiddenInputRef.current?.focus()}>
        <input
          ref={hiddenInputRef}
          type="text"
          className="kf-hidden-input"
          value=""
          aria-label="Tippeingabe"
          onChange={(e) => {
            const val = e.target.value;
            if (val) {
              for (const c of val) processChar(c);
            }
          }}
        />

        <div className="kf-hud-card">
          <div className="kf-hud-top">
            <div>{headerLeft}</div>
            <div className="kf-hud-metrics">
              <span className="kf-metric">
                <b>{liveStats.netWpm}</b>
                <small>WPM</small>
              </span>
              <span className="kf-metric">
                <b>{liveStats.accuracyPct} %</b>
                <small>Genauigkeit</small>
              </span>
              {tab === 'speed' && (
                <span className="kf-metric">
                  <b>{timeRemain} s</b>
                  <small>Restzeit</small>
                </span>
              )}
              <button type="button" className="kf-btn outline sm" onClick={resetRun}>
                <IconRefresh size={13} /> Neu
              </button>
            </div>
          </div>

          <div className="kf-progress-track">
            <div className="kf-progress-fill" style={{ width: `${pct}%` }} />
          </div>

          <div className={`kf-stream${tab === 'code' ? ' mono' : ''}`} aria-live="off">
            {activeTarget.split('').map((ch, idx) => {
              const cls =
                idx < typed.length
                  ? typed[idx] === ch
                    ? 'ok'
                    : 'bad'
                  : idx === typed.length
                    ? 'cur'
                    : 'pend';
              return (
                <span key={idx} className={`kf-ch ${cls}`}>
                  {ch === ' ' && cls === 'bad' ? '·' : ch}
                </span>
              );
            })}
          </div>
        </div>

        {finishedResult ? (
          <div className="kf-result-card">
            <div>
              <h3>
                {finishedResult.stars !== undefined
                  ? `${finishedResult.stars} ★ · Lektion abgeschlossen!`
                  : 'Sprint abgeschlossen!'}
              </h3>
              <p className="kf-muted">
                Netto-Tempo: <b>{finishedResult.wpm} WPM</b> · Genauigkeit: <b>{finishedResult.acc} %</b>
              </p>
            </div>
            <div className="kf-row-gap">
              <button type="button" className="kf-btn outline sm" onClick={resetRun}>
                Nochmal
              </button>
              {tab === 'learn' && customDrill === null && (
                <button
                  type="button"
                  className="kf-btn primary sm"
                  onClick={() => {
                    const idx = KEYFLOW_LESSONS.findIndex((x) => x.id === lesson.id);
                    const next = KEYFLOW_LESSONS[(idx + 1) % KEYFLOW_LESSONS.length];
                    setActiveLessonId(next.id);
                  }}
                >
                  Nächste Lektion →
                </button>
              )}
              {customDrill !== null && (
                <button
                  type="button"
                  className="kf-btn primary sm"
                  onClick={() => {
                    setCustomDrill(null);
                    setPathView('tree');
                  }}
                >
                  Zurück zur Übersicht
                </button>
              )}
            </div>
          </div>
        ) : (
          <KeyboardVisual
            layout={settings.layout}
            nextChar={nextChar}
            lastErrorChar={lastErrChar}
            showFingerColors={settings.showFingerColors}
            onVirtualKey={(ch) => processChar(ch)}
          />
        )}
      </div>
    );
  };

  return (
    <div className="keyflow-root">
      <header className="kf-topbar">
        <div className="kf-brand">
          <KeyflowLogo size={32} className="kf-logo-svg" />
          <div>
            <b>Keyflow</b>
            <small>Studio</small>
          </div>
        </div>

        <nav className="kf-nav" role="tablist" aria-label="Keyflow Bereiche">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`kf-nav-btn${tab === t.id ? ' on' : ''}`}
              onClick={() => {
                setCustomDrill(null);
                setTab(t.id);
              }}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="kf-top-right">
          <button
            type="button"
            className="kf-chip on"
            onClick={() => updateKeyflowSettings({ layout: settings.layout === 'qwertz' ? 'qwerty' : 'qwertz' })}
            title="Tastaturlayout umschalten"
          >
            {settings.layout.toUpperCase()}
          </button>
          <button
            type="button"
            className={`kf-chip${settings.soundOn ? ' on' : ''}`}
            onClick={() => updateKeyflowSettings({ soundOn: !settings.soundOn })}
            title="Tastatur-Klickgeräusch umschalten"
          >
            {settings.soundOn ? 'Klick AN' : 'Klick AUS'}
          </button>
          <button type="button" className="kf-btn ghost sm" onClick={() => void toggleFullscreen()}>
            {isFs ? 'Fenster' : 'Vollbild'}
          </button>
          <button type="button" className="kf-btn ghost sm" onClick={() => void exitApp()}>
            <IconClose size={14} /> Beenden
          </button>
        </div>
      </header>

      <main className="kf-main">
        {tab === 'learn' && pathView === 'tree' && customDrill === null && (
          <div className="kf-path-wrap">
            <div className="kf-path-banner">
              <div className="kf-row-gap">
                <span className="kf-badge">{completedLessons} / {KEYFLOW_LESSONS.length} Lektionen</span>
                <span className="kf-badge">★ {totalStars} / {KEYFLOW_LESSONS.length * 3}</span>
                <span className="kf-badge">Bestwert: {state.bestWpm} WPM</span>
              </div>
              <button
                type="button"
                className="kf-btn primary sm"
                onClick={() => {
                  const next = KEYFLOW_LESSONS.find((l) => !(state.lessonStars[l.id] > 0)) ?? KEYFLOW_LESSONS[0];
                  setActiveLessonId(next.id);
                  setPathView('practice');
                }}
              >
                <IconPlay size={13} /> Weiterlernen: {lesson.title}
              </button>
            </div>

            {KEYFLOW_STAGES.map((st, sIdx) => {
              const items = KEYFLOW_LESSONS.filter((l) => l.stage === st.id);
              const doneCnt = items.filter((l) => (state.lessonStars[l.id] ?? 0) > 0).length;
              return (
                <section key={st.id} className="kf-stage-sec">
                  <div className="kf-stage-head">
                    <div>
                      <small className="kf-stage-kicker">Stufe {st.id} · {doneCnt}/{items.length} fertig</small>
                      <h3>{st.title}</h3>
                      <p className="kf-muted">{st.subtitle}</p>
                    </div>
                  </div>
                  <div className="kf-winding-list">
                    {items.map((item, idx) => {
                      const stars = state.lessonStars[item.id] ?? 0;
                      const isCur = item.id === lesson.id;
                      const offset = Math.round(Math.sin((idx + sIdx) * 1.15) * 44);
                      return (
                        <div key={item.id} className="kf-node-row" style={{ ['--offset-x' as string]: `${offset}px` }}>
                          <button
                            type="button"
                            className={`kf-node-circle${stars > 0 ? ' done' : ''}${isCur ? ' cur' : ''}`}
                            onClick={() => {
                              setActiveLessonId(item.id);
                              setPathView('practice');
                            }}
                          >
                            {stars > 0 ? <IconCheck size={18} /> : <IconPlay size={18} />}
                          </button>
                          <div className="kf-node-meta">
                            <b>{item.title}</b>
                            <small className="kf-muted">{item.focusKeys} · Ziel {item.targetWpm} WPM</small>
                            <div className="kf-stars" aria-label={`${stars} von 3 Sternen`}>
                              {[1, 2, 3].map((n) => (
                                <span key={n} className={n <= stars ? 'on' : ''}>★</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </div>
        )}

        {(tab === 'learn' && pathView === 'practice') || customDrill !== null ? (
          renderTypingStage(
            <div className="kf-row-gap">
              <button
                type="button"
                className="kf-btn ghost sm"
                onClick={() => {
                  setCustomDrill(null);
                  setPathView('tree');
                }}
              >
                ← Pfad
              </button>
              <div>
                <b>{customDrill !== null ? 'Schwächen-Drill' : lesson.title}</b>
                <small className="kf-muted" style={{ display: 'block' }}>
                  {customDrill !== null ? 'Gezieltes Training deiner häufigsten Vertipper' : lesson.tip}
                </small>
              </div>
            </div>,
          )
        ) : null}

        {tab === 'speed' && customDrill === null && (
          <div className="kf-tool-col">
            <div className="kf-hud-card kf-toolbar-row">
              <div className="kf-seg">
                {([30, 60, 120] as const).map((sec) => (
                  <button key={sec} type="button" className={speedSec === sec ? 'on' : ''} onClick={() => setSpeedSec(sec)}>
                    {sec} s
                  </button>
                ))}
              </div>
              <select
                className="kf-select"
                aria-label="Testtext wählen"
                value={speedTextId}
                onChange={(e) => {
                  setCustomText('');
                  setSpeedTextId(e.target.value);
                }}
              >
                {SPEED_TEXTS.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title}
                  </option>
                ))}
              </select>
              <input
                type="text"
                className="kf-select"
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                placeholder="Eigenen Übungstext oder Lernnotiz einfügen …"
                aria-label="Eigenen Übungstext eingeben"
              />
            </div>
            {renderTypingStage(<b>Speed-Test ({speedSec} Sekunden)</b>)}
          </div>
        )}

        {tab === 'code' && customDrill === null && (
          <div className="kf-tool-col">
            <div className="kf-hud-card kf-toolbar-row">
              <div className="kf-seg">
                {(['Alle', 'Python', 'JavaScript', 'SQL', 'HTML'] as const).map((lg) => (
                  <button key={lg} type="button" className={codeLang === lg ? 'on' : ''} onClick={() => setCodeLang(lg)}>
                    {lg}
                  </button>
                ))}
              </div>
              <select
                className="kf-select"
                aria-label="Code-Snippet wählen"
                value={snippet.id}
                onChange={(e) => setCodeId(e.target.value)}
              >
                {filteredSnippets.map((s) => (
                  <option key={s.id} value={s.id}>
                    [{s.lang}] {s.title}
                  </option>
                ))}
              </select>
            </div>
            {renderTypingStage(
              <div>
                <b>[{snippet.lang}] {snippet.title}</b>
                <small className="kf-muted" style={{ display: 'block' }}>
                  Sonderzeichen &amp; Syntax sauber im Fluss tippen
                </small>
              </div>,
            )}
          </div>
        )}

        {tab === 'heatmap' && customDrill === null && (
          <div className="kf-heat-grid">
            <section className="kf-hud-card">
              <div className="kf-hud-top">
                <div>
                  <b>Tasten-Fehler-Heatmap</b>
                  <small className="kf-muted" style={{ display: 'block' }}>
                    Grün = sicher · Gelb = leicht unsicher · Rot = bremst dich oft aus
                  </small>
                </div>
                <span className="kf-badge">
                  Serie: {state.practiceLog.streakDays} T. · {state.practiceLog.totalChars} Zeichen
                </span>
              </div>
              <KeyboardVisual layout={settings.layout} heatmapStats={state.keyStats} showFingerColors={false} />
            </section>

            <section className="kf-hud-card">
              <div className="kf-hud-top">
                <b>Häufigste Stolper-Tasten</b>
                <button
                  type="button"
                  className="kf-btn primary sm"
                  onClick={() => setCustomDrill(buildWeaknessDrill(weakKeysSorted.map((w) => w.key)))}
                >
                  Schwächen-Drill starten
                </button>
              </div>
              {weakKeysSorted.length > 0 ? (
                <div className="kf-weak-list">
                  {weakKeysSorted.map((w) => (
                    <div key={w.key} className="kf-weak-pill">
                      <kbd>{w.key === ' ' ? 'Space' : w.key.toUpperCase()}</kbd>
                      <span>{w.errPct} % Fehler ({w.miss}/{w.total})</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="kf-muted">
                  Noch zu wenig Tippdaten – starte eine Lektion oder einen Sprint, dann füllt sich die Heatmap live.
                </p>
              )}

              {state.history.length > 0 && (
                <div className="kf-hist-block">
                  <b>Letzte WPM-Läufe (Bestwert: {state.bestWpm} WPM)</b>
                  <div className="kf-hist-bars">
                    {state.history.slice(0, 10).reverse().map((h, i) => (
                      <div key={i} className="kf-hist-col" title={`${h.wpm} WPM · ${h.accuracyPct} %`}>
                        <i style={{ height: `${Math.max(14, Math.min(100, Math.round((h.wpm / Math.max(40, state.bestWpm)) * 100)))}%` }} />
                        <small>{h.wpm}</small>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
