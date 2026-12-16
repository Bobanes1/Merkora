/**
 * ChessLab – Standalone Offline Chess Academy, Tactics Puzzles, Opening Trainer & AI Sparring (/chesslab).
 * Isolated from Merkora core (`chesslab.v1` in localStorage).
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { useGoBack } from '../../lib/navHistory';
import { IconCheck, IconClose, IconPlay, IconRefresh } from '../../components/Icons';
import { ChesslabLogo } from '../../components/StudioLogos';
import { setFullscreen } from '../../lib/desktop';
import { ChessBoard, ChessPieceSvg } from './ChessBoard';
import { CHESS_LESSONS, CHESS_OPENINGS, CHESS_PUZZLES, CHESS_STAGES } from './chessContent';
import {
  applyMove,
  chooseAiMove,
  findLegalMove,
  formatMoveSan,
  getGameStatus,
  INITIAL_FEN,
  moveToUci,
  parseFen,
  type ChessMove,
  type ChessPosition,
  type Color,
  type Piece,
} from './chessEngine';
import {
  recordChessGamePlayed,
  recordChessLesson,
  recordChessOpening,
  recordChessPuzzle,
  updateChessSettings,
  useChessStore,
  type BoardTheme,
} from './chessStore';
import './chesslab.css';

type StudioTab = 'learn' | 'puzzles' | 'openings' | 'play';

const TABS: { id: StudioTab; label: string }[] = [
  { id: 'learn', label: 'Lernen' },
  { id: 'puzzles', label: 'Taktik-Puzzles' },
  { id: 'openings', label: 'Eröffnungen' },
  { id: 'play', label: 'Gegen KI' },
];

export default function ChesslabApp() {
  const goBack = useGoBack('/tools');
  const state = useChessStore();
  const { settings } = state;

  const [tab, setTab] = useState<StudioTab>('learn');
  const [isFs, setIsFs] = useState(() => Boolean(typeof document !== 'undefined' && document.fullscreenElement));

  // Learning Path & active puzzle/lesson state
  const [pathView, setPathView] = useState<'tree' | 'challenge'>('tree');
  const [activeLessonId, setActiveLessonId] = useState<string>(() => {
    const next = CHESS_LESSONS.find((l) => !(state.lessonStars[l.id] > 0));
    return (next ?? CHESS_LESSONS[0]).id;
  });

  // Puzzle tab state
  const [pzDiff, setPzDiff] = useState<'Alle' | 'Leicht' | 'Mittel' | 'Schwer'>('Alle');
  const [puzzleIdx, setPuzzleIdx] = useState(0);

  // Active challenge runner shared by 'learn' (challenge view) & 'puzzles'
  const [chPos, setChPos] = useState<ChessPosition>(() => parseFen(CHESS_LESSONS[0].fen));
  const [chStep, setChStep] = useState(0);
  const [chLastMove, setChLastMove] = useState<{ from: number; to: number } | null>(null);
  const [chFeedback, setChFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [chSolved, setChSolved] = useState(false);
  const [chMistakes, setChMistakes] = useState(0);
  const [chHintArrow, setChHintArrow] = useState<{ from: number; to: number } | null>(null);
  const [chUsedHint, setChUsedHint] = useState(false);
  const [chBusy, setChBusy] = useState(false);
  const chTimerRef = useRef<number | null>(null);

  // Openings tab state
  const [openingId, setOpeningId] = useState(CHESS_OPENINGS[0].id);
  const [opPos, setOpPos] = useState<ChessPosition>(() => parseFen(INITIAL_FEN));
  const [opStep, setOpStep] = useState(0);
  const [opLastMove, setOpLastMove] = useState<{ from: number; to: number } | null>(null);
  const [opNote, setOpNote] = useState('');
  const [opErr, setOpErr] = useState('');
  const [opBusy, setOpBusy] = useState(false);
  const opTimerRef = useRef<number | null>(null);

  // VS AI tab state
  const [aiPos, setAiPos] = useState<ChessPosition>(() => parseFen(INITIAL_FEN));
  const [aiHistory, setAiHistory] = useState<Array<{ pos: ChessPosition; san: string; last: { from: number; to: number } }>>([]);
  const [aiFlip, setAiFlip] = useState(false);
  const [aiThinking, setAiThinking] = useState(false);
  const recordedGameRef = useRef(false);

  useEffect(() => {
    document.title = 'ChessLab – Taktik, Eröffnungen & Schach-Akademie';
    const onFs = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFs);
    return () => {
      document.removeEventListener('fullscreenchange', onFs);
      if (chTimerRef.current !== null) window.clearTimeout(chTimerRef.current);
      if (opTimerRef.current !== null) window.clearTimeout(opTimerRef.current);
    };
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

  const activeLesson = useMemo(
    () => CHESS_LESSONS.find((l) => l.id === activeLessonId) ?? CHESS_LESSONS[0],
    [activeLessonId],
  );
  const filteredPuzzles = useMemo(
    () => (pzDiff === 'Alle' ? CHESS_PUZZLES : CHESS_PUZZLES.filter((p) => p.difficulty === pzDiff)),
    [pzDiff],
  );
  const activePuzzle = filteredPuzzles[puzzleIdx % filteredPuzzles.length] ?? CHESS_PUZZLES[0];
  const activeOpening = useMemo(
    () => CHESS_OPENINGS.find((o) => o.id === openingId) ?? CHESS_OPENINGS[0],
    [openingId],
  );

  // Sync Lesson or Puzzle challenge board
  const currentChallenge = tab === 'puzzles' ? activePuzzle : activeLesson;
  const resetChallengeState = () => {
    if (chTimerRef.current !== null) {
      window.clearTimeout(chTimerRef.current);
      chTimerRef.current = null;
    }
    setChPos(parseFen(currentChallenge.fen));
    setChStep(0);
    setChLastMove(null);
    setChFeedback(null);
    setChSolved(false);
    setChMistakes(0);
    setChHintArrow(null);
    setChUsedHint(false);
    setChBusy(false);
  };

  useEffect(() => {
    resetChallengeState();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentChallenge, tab, pathView]);

  // Sync Opening rehearsal board (if opening is for Black, auto-play White's 1st move!)
  const startOpeningDrill = (op = activeOpening) => {
    if (opTimerRef.current !== null) {
      window.clearTimeout(opTimerRef.current);
      opTimerRef.current = null;
    }
    let p = parseFen(INITIAL_FEN);
    let step = 0;
    let last: { from: number; to: number } | null = null;
    let note = 'Spiele die hervorgehobenen Züge deiner Seite aus dem Gedächtnis.';
    if (op.side === 'b' && op.moves.length > 0) {
      const m = findLegalMove(p, op.moves[0].uci);
      if (m) {
        p = applyMove(p, m);
        last = { from: m.from, to: m.to };
        note = op.moves[0].note;
        step = 1;
      }
    }
    setOpPos(p);
    setOpStep(step);
    setOpLastMove(last);
    setOpNote(note);
    setOpErr('');
    setOpBusy(false);
  };

  useEffect(() => {
    startOpeningDrill(activeOpening);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeOpening]);

  const handleChallengeMove = (move: ChessMove) => {
    if (chSolved || chBusy) return;
    const expectedUci = currentChallenge.solution[chStep];
    if (!expectedUci) return;
    const uci = moveToUci(move);
    let next = applyMove(chPos, move);
    const isFinalMatePly =
      Boolean(currentChallenge.expectMate) && chStep === currentChallenge.solution.length - 1;
    const accepted = uci === expectedUci || (isFinalMatePly && getGameStatus(next) === 'checkmate');
    if (!accepted) {
      setChMistakes((m) => m + 1);
      setChFeedback({ ok: false, msg: 'Nicht der stärkste Zug – schau genau nach Schach, Fesselung oder Gabel.' });
      return;
    }

    setChHintArrow(null);
    let nextStep = chStep + 1;
    let last = { from: move.from, to: move.to };

    if (nextStep < currentChallenge.solution.length) {
      // Auto-play scripted opponent reply cleanly
      const replyUci = currentChallenge.solution[nextStep];
      const reply = findLegalMove(next, replyUci);
      setChPos(next);
      setChLastMove(last);
      setChBusy(true);
      setChFeedback({ ok: true, msg: 'Stark! Gegner zieht …' });

      chTimerRef.current = window.setTimeout(() => {
        chTimerRef.current = null;
        if (reply) {
          next = applyMove(next, reply);
          last = { from: reply.from, to: reply.to };
          nextStep++;
        }
        setChPos(next);
        setChStep(nextStep);
        setChLastMove(last);
        setChBusy(false);
        if (nextStep >= currentChallenge.solution.length) {
          completeChallenge();
        } else {
          setChFeedback({ ok: true, msg: 'Jetzt vollenden!' });
        }
      }, 320);
      return;
    }

    setChPos(next);
    setChStep(nextStep);
    setChLastMove(last);
    completeChallenge();
  };

  const completeChallenge = () => {
    setChSolved(true);
    if (tab === 'learn') {
      const stars = chMistakes === 0 && !chUsedHint ? 3 : chMistakes <= 1 ? 2 : 1;
      recordChessLesson(activeLesson.id, stars);
      setChFeedback({ ok: true, msg: `Geschafft! ${stars} ★ erhalten.` });
    } else {
      const firstTry = chMistakes === 0 && !chUsedHint;
      recordChessPuzzle(activePuzzle.id, firstTry, 18);
      setChFeedback({ ok: true, msg: firstTry ? 'Perfekt gelöst! (+18 Rating)' : 'Gelöst! (+4 Rating)' });
    }
  };

  const handleOpeningMove = (move: ChessMove) => {
    if (opBusy || opStep >= activeOpening.moves.length) return;
    const expected = activeOpening.moves[opStep];
    if (moveToUci(move) !== expected.uci) {
      setOpErr('Das weicht von der Hauptvariante ab – probiere einen aktiveren Zug.');
      return;
    }
    setOpErr('');
    let next = applyMove(opPos, move);
    let nextIdx = opStep + 1;
    let last = { from: move.from, to: move.to };
    let note = expected.note;

    if (nextIdx < activeOpening.moves.length) {
      const oppMoveSpec = activeOpening.moves[nextIdx];
      const oppMove = findLegalMove(next, oppMoveSpec.uci);
      setOpPos(next);
      setOpLastMove(last);
      setOpNote(note);
      setOpBusy(true);
      opTimerRef.current = window.setTimeout(() => {
        opTimerRef.current = null;
        if (oppMove) {
          next = applyMove(next, oppMove);
          last = { from: oppMove.from, to: oppMove.to };
          note = oppMoveSpec.note;
          nextIdx++;
        }
        setOpPos(next);
        setOpStep(nextIdx);
        setOpLastMove(last);
        setOpNote(note);
        setOpBusy(false);
        if (nextIdx >= activeOpening.moves.length) {
          recordChessOpening(activeOpening.id);
        }
      }, 300);
      return;
    }

    setOpPos(next);
    setOpStep(nextIdx);
    setOpLastMove(last);
    setOpNote(note);
    recordChessOpening(activeOpening.id);
  };

  // VS AI game loop
  const aiStatus = useMemo(() => getGameStatus(aiPos), [aiPos]);
  useEffect(() => {
    if (tab !== 'play' || aiStatus !== 'playing') return;
    if (aiPos.turn === settings.playAs) return;
    setAiThinking(true);
    const t = window.setTimeout(() => {
      const reply = chooseAiMove(aiPos, settings.aiLevel);
      if (reply) {
        const san = formatMoveSan(aiPos, reply);
        const nextPos = applyMove(aiPos, reply);
        setAiHistory((h) => [...h, { pos: aiPos, san, last: { from: reply.from, to: reply.to } }]);
        setAiPos(nextPos);
      }
      setAiThinking(false);
    }, 180);
    return () => window.clearTimeout(t);
  }, [tab, aiPos, aiStatus, settings.playAs, settings.aiLevel]);

  useEffect(() => {
    if (aiStatus !== 'playing' && !recordedGameRef.current && aiHistory.length > 0) {
      recordedGameRef.current = true;
      recordChessGamePlayed();
    }
  }, [aiStatus, aiHistory.length]);

  const startNewAiGame = (asColor: Color = settings.playAs) => {
    recordedGameRef.current = false;
    setAiPos(parseFen(INITIAL_FEN));
    setAiHistory([]);
    updateChessSettings({ playAs: asColor });
  };

  const handleAiHumanMove = (move: ChessMove) => {
    if (aiStatus !== 'playing' || aiPos.turn !== settings.playAs || aiThinking) return;
    const san = formatMoveSan(aiPos, move);
    const nextPos = applyMove(aiPos, move);
    setAiHistory((h) => [...h, { pos: aiPos, san, last: { from: move.from, to: move.to } }]);
    setAiPos(nextPos);
  };

  const undoAiPair = () => {
    if (!aiHistory.length || aiThinking) return;
    const backSteps = aiHistory.length >= 2 && aiPos.turn === settings.playAs ? 2 : 1;
    const targetIdx = Math.max(0, aiHistory.length - backSteps);
    setAiPos(aiHistory[targetIdx].pos);
    setAiHistory((h) => h.slice(0, targetIdx));
  };

  // Captured pieces calculation
  const capturedMaterial = useMemo(() => {
    const startCounts: Record<string, number> = { wp: 8, wn: 2, wb: 2, wr: 2, wq: 1, bp: 8, bn: 2, bb: 2, br: 2, bq: 1 };
    for (const p of aiPos.board) {
      if (!p || p.type === 'k') continue;
      const k = `${p.color}${p.type}`;
      startCounts[k] = Math.max(0, (startCounts[k] ?? 0) - 1);
    }
    const caps: Piece[] = [];
    for (const [k, n] of Object.entries(startCounts)) {
      for (let i = 0; i < n; i++) {
        caps.push({ color: k[0] as Color, type: k[1] as Piece['type'] });
      }
    }
    return caps;
  }, [aiPos.board]);

  const completedLessons = Object.values(state.lessonStars).filter((s) => s > 0).length;
  const totalStars = Object.values(state.lessonStars).reduce((a, b) => a + b, 0);

  return (
    <div className="chesslab-root">
      <header className="ch-topbar">
        <div className="ch-brand">
          <ChesslabLogo size={32} className="ch-logo-svg" />
          <div>
            <b>ChessLab</b>
            <small>Schach-Akademie</small>
          </div>
        </div>

        <nav className="ch-nav" role="tablist" aria-label="ChessLab Bereiche">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`ch-nav-btn${tab === t.id ? ' on' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="ch-top-right">
          <select
            className="ch-select-sm"
            aria-label="Brett-Design"
            value={settings.boardTheme}
            onChange={(e) => updateChessSettings({ boardTheme: e.target.value as BoardTheme })}
          >
            <option value="classic">Holz</option>
            <option value="slate">Schiefer</option>
            <option value="emerald">Turnier</option>
          </select>
          <span className="ch-badge">Elo {state.puzzleRating}</span>
          <button type="button" className="ch-btn ghost sm" onClick={() => void toggleFullscreen()}>
            {isFs ? 'Fenster' : 'Vollbild'}
          </button>
          <button type="button" className="ch-btn ghost sm" onClick={() => void exitApp()}>
            <IconClose size={14} /> Beenden
          </button>
        </div>
      </header>

      <main className="ch-main">
        {tab === 'learn' && pathView === 'tree' && (
          <div className="ch-path-wrap">
            <div className="ch-banner">
              <div className="ch-row-gap">
                <span className="ch-badge">{completedLessons} / {CHESS_LESSONS.length} Lektionen</span>
                <span className="ch-badge">★ {totalStars} / {CHESS_LESSONS.length * 3}</span>
              </div>
              <button
                type="button"
                className="ch-btn primary sm"
                onClick={() => {
                  const next = CHESS_LESSONS.find((l) => !(state.lessonStars[l.id] > 0)) ?? CHESS_LESSONS[0];
                  setActiveLessonId(next.id);
                  setPathView('challenge');
                }}
              >
                <IconPlay size={13} /> Weiterlernen: {activeLesson.title}
              </button>
            </div>

            {CHESS_STAGES.map((st, sIdx) => {
              const items = CHESS_LESSONS.filter((l) => l.stage === st.id);
              const done = items.filter((l) => (state.lessonStars[l.id] ?? 0) > 0).length;
              return (
                <section key={st.id} className="ch-card">
                  <small className="ch-kicker">Stufe {st.id} · {done}/{items.length} fertig</small>
                  <h3 style={{ margin: '2px 0' }}>{st.title}</h3>
                  <p className="ch-muted">{st.subtitle}</p>
                  <div className="ch-winding">
                    {items.map((item, idx) => {
                      const stars = state.lessonStars[item.id] ?? 0;
                      const isCur = item.id === activeLesson.id;
                      const offset = Math.round(Math.sin((idx + sIdx) * 1.15) * 44);
                      return (
                        <div key={item.id} className="ch-node-row" style={{ ['--offset-x' as string]: `${offset}px` }}>
                          <button
                            type="button"
                            className={`ch-node-circle${stars > 0 ? ' done' : ''}${isCur ? ' cur' : ''}`}
                            onClick={() => {
                              setActiveLessonId(item.id);
                              setPathView('challenge');
                            }}
                          >
                            {stars > 0 ? <IconCheck size={18} /> : <IconPlay size={18} />}
                          </button>
                          <div className="ch-node-meta">
                            <b>{item.title}</b>
                            <small className="ch-muted">{item.subtitle}</small>
                            <div className="ch-stars">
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

        {((tab === 'learn' && pathView === 'challenge') || tab === 'puzzles') && (
          <div className="ch-split">
            <ChessBoard
              position={chPos}
              orientation={currentChallenge.orientation}
              theme={settings.boardTheme}
              showCoords={settings.showCoords}
              interactive={!chSolved && !chBusy}
              lastMove={chLastMove}
              hintSquares={chHintArrow}
              onMove={handleChallengeMove}
            />

            <aside className="ch-side">
              <section className="ch-card">
                <div className="ch-row-between">
                  {tab === 'learn' ? (
                    <button type="button" className="ch-btn ghost sm" onClick={() => setPathView('tree')}>
                      ← Pfad
                    </button>
                  ) : (
                    <div className="ch-seg">
                      {(['Alle', 'Leicht', 'Mittel', 'Schwer'] as const).map((d) => (
                        <button
                          key={d}
                          type="button"
                          className={pzDiff === d ? 'on' : ''}
                          onClick={() => {
                            setPzDiff(d);
                            setPuzzleIdx(0);
                          }}
                        >
                          {d}
                        </button>
                      ))}
                    </div>
                  )}
                  <span className="ch-badge">
                    {tab === 'puzzles'
                      ? `${activePuzzle.difficulty} · ${activePuzzle.rating}`
                      : `Stufe ${activeLesson.stage}`}
                  </span>
                </div>

                <h3 style={{ margin: '10px 0 4px' }}>
                  {tab === 'puzzles' ? activePuzzle.theme : activeLesson.title}
                </h3>
                <p className="ch-muted">
                  {tab === 'puzzles' ? activePuzzle.prompt : activeLesson.tip}
                </p>

                <div className="ch-status-pill">
                  {chPos.turn === 'w' ? 'Weiß am Zug' : 'Schwarz am Zug'}
                </div>

                {chFeedback && (
                  <div className={`ch-feedback ${chFeedback.ok ? 'ok' : 'bad'}`}>
                    {chFeedback.msg}
                  </div>
                )}

                <div className="ch-row-gap" style={{ marginTop: 10 }}>
                  {!chSolved && (
                    <button
                      type="button"
                      className="ch-btn outline sm"
                      onClick={() => {
                        const uci = currentChallenge.solution[chStep];
                        const m = uci ? findLegalMove(chPos, uci) : null;
                        if (m) {
                          setChHintArrow({ from: m.from, to: m.to });
                          setChUsedHint(true);
                        }
                      }}
                    >
                      Tipp anzeigen
                    </button>
                  )}
                  <button
                    type="button"
                    className="ch-btn ghost sm"
                    onClick={resetChallengeState}
                  >
                    <IconRefresh size={13} /> Reset
                  </button>
                  {chSolved && (
                    <button
                      type="button"
                      className="ch-btn primary sm"
                      onClick={() => {
                        if (tab === 'learn') {
                          const idx = CHESS_LESSONS.findIndex((x) => x.id === activeLesson.id);
                          setActiveLessonId(CHESS_LESSONS[(idx + 1) % CHESS_LESSONS.length].id);
                        } else {
                          setPuzzleIdx((i) => (i + 1) % filteredPuzzles.length);
                        }
                      }}
                    >
                      {tab === 'learn' ? 'Nächste Lektion →' : 'Nächstes Puzzle →'}
                    </button>
                  )}
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'openings' && (
          <div className="ch-split">
            <ChessBoard
              position={opPos}
              orientation={activeOpening.side}
              theme={settings.boardTheme}
              showCoords={settings.showCoords}
              interactive={!opBusy && opStep < activeOpening.moves.length}
              lastMove={opLastMove}
              onMove={handleOpeningMove}
            />

            <aside className="ch-side">
              <section className="ch-card">
                <div className="ch-row-between">
                  <b>Eröffnungs-Trainer</b>
                  <span className="ch-badge">
                    {state.openingMastery[activeOpening.id] ? 'Gemeistert ★' : `ECO ${activeOpening.eco}`}
                  </span>
                </div>

                <div className="ch-open-list">
                  {CHESS_OPENINGS.map((op) => (
                    <button
                      key={op.id}
                      type="button"
                      className={`ch-open-item${op.id === activeOpening.id ? ' on' : ''}`}
                      onClick={() => setOpeningId(op.id)}
                    >
                      <span>{op.name}</span>
                      <small>{state.openingMastery[op.id] ? '★' : op.side === 'w' ? 'Weiß' : 'Schwarz'}</small>
                    </button>
                  ))}
                </div>

                <p className="ch-muted" style={{ marginTop: 10 }}>{activeOpening.summary}</p>
                <div className="ch-feedback ok" style={{ marginTop: 8 }}>
                  <b>Zug {Math.min(opStep + 1, activeOpening.moves.length)} / {activeOpening.moves.length}:</b>{' '}
                  {opNote}
                </div>
                {opErr && <div className="ch-feedback bad">{opErr}</div>}

                <div className="ch-row-gap" style={{ marginTop: 10 }}>
                  <button type="button" className="ch-btn outline sm" onClick={() => startOpeningDrill(activeOpening)}>
                    <IconRefresh size={13} /> Neu üben
                  </button>
                  {opStep < activeOpening.moves.length && (
                    <button
                      type="button"
                      className="ch-btn primary sm"
                      onClick={() => {
                        const m = findLegalMove(opPos, activeOpening.moves[opStep].uci);
                        if (m) handleOpeningMove(m);
                      }}
                    >
                      Zug zeigen
                    </button>
                  )}
                </div>
              </section>
            </aside>
          </div>
        )}

        {tab === 'play' && (
          <div className="ch-split">
            <ChessBoard
              position={aiPos}
              orientation={aiFlip ? (settings.playAs === 'w' ? 'b' : 'w') : settings.playAs}
              theme={settings.boardTheme}
              showCoords={settings.showCoords}
              interactive={aiStatus === 'playing' && aiPos.turn === settings.playAs && !aiThinking}
              lastMove={aiHistory[aiHistory.length - 1]?.last ?? null}
              onMove={handleAiHumanMove}
            />

            <aside className="ch-side">
              <section className="ch-card">
                <div className="ch-row-between">
                  <b>Freie Partie gegen KI</b>
                  <span className="ch-badge">
                    {aiStatus === 'checkmate'
                      ? aiPos.turn === 'w'
                        ? 'Matt · Schwarz siegt'
                        : 'Matt · Weiß siegt'
                      : aiStatus === 'stalemate'
                        ? 'Patt (Remis)'
                        : aiStatus === 'draw'
                          ? 'Remis'
                          : aiThinking
                            ? 'KI denkt …'
                            : aiPos.turn === settings.playAs
                              ? 'Dein Zug'
                              : 'KI am Zug'}
                  </span>
                </div>

                <div className="ch-row-gap" style={{ marginTop: 10 }}>
                  <div className="ch-seg" aria-label="Spielstärke">
                    {([1, 2, 3] as const).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        className={settings.aiLevel === lvl ? 'on' : ''}
                        onClick={() => updateChessSettings({ aiLevel: lvl })}
                      >
                        {lvl === 1 ? 'Leicht' : lvl === 2 ? 'Mittel' : 'Stark'}
                      </button>
                    ))}
                  </div>
                  <div className="ch-seg" aria-label="Eigene Farbe">
                    <button type="button" className={settings.playAs === 'w' ? 'on' : ''} onClick={() => startNewAiGame('w')}>
                      Weiß
                    </button>
                    <button type="button" className={settings.playAs === 'b' ? 'on' : ''} onClick={() => startNewAiGame('b')}>
                      Schwarz
                    </button>
                  </div>
                </div>

                <div className="ch-row-gap" style={{ marginTop: 10 }}>
                  <button type="button" className="ch-btn outline sm" disabled={!aiHistory.length || aiThinking} onClick={undoAiPair}>
                    Undo
                  </button>
                  <button type="button" className="ch-btn outline sm" onClick={() => setAiFlip((f) => !f)}>
                    Brett drehen
                  </button>
                  <button type="button" className="ch-btn primary sm" onClick={() => startNewAiGame(settings.playAs)}>
                    <IconRefresh size={13} /> Neue Partie
                  </button>
                </div>

                {capturedMaterial.length > 0 && (
                  <div className="ch-caps">
                    {capturedMaterial.map((p, idx) => (
                      <ChessPieceSvg key={idx} piece={p} size={20} />
                    ))}
                  </div>
                )}

                <div className="ch-movelog">
                  {aiHistory.length === 0 ? (
                    <span className="ch-muted">Noch keine Züge gespielt.</span>
                  ) : (
                    aiHistory.map((h, i) => (
                      <span key={i} className="ch-move-chip">
                        {i % 2 === 0 ? `${Math.floor(i / 2) + 1}. ` : ''}
                        {h.san}
                      </span>
                    ))
                  )}
                </div>
              </section>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
