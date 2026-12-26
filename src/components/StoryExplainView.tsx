/**
 * Studyflix-style Story Cards view with built-in Piper Auto-Play:
 * - Segmented story progress bar at the top (clickable jump to any slide)
 * - Colored callout boxes (Merke!, Beispiel, Achtung/Falle!, Eselsbrücke)
 * - Progressive step-by-step reveal for lists ("Schritt 1 → 2 → 3")
 * - 1-click Auto-Play: reads each slide via Piper Neural-TTS (or OS voice) and advances automatically
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { speak, stopSpeaking, useCanSpeak } from '../lib/speech';
import { markdownToStoryDeck, type CalloutKind } from '../lib/storyExplain';
import { CardContent } from './CardContent';
import { IconChevron, IconPause, IconPlay, IconSpeaker } from './Icons';
import { Markdown } from './Markdown';
import { useLiveSpeechHighlight } from './useLiveSpeechHighlight';

const CALLOUT_ICON: Record<CalloutKind, string> = {
  merke: '📌',
  example: '💡',
  pitfall: '⚠️',
  tip: '🧠',
};

export function StoryExplainView({
  markdown,
  title = 'Erklärung',
  compact = false,
}: {
  markdown: string;
  title?: string;
  compact?: boolean;
}) {
  const slides = useMemo(() => markdownToStoryDeck(markdown, title), [markdown, title]);
  const canSpeak = useCanSpeak();
  const cardRef = useRef<HTMLDivElement>(null);
  const speechScope = useMemo(() => `story-${title}-${slides.length}`, [title, slides.length]);
  useLiveSpeechHighlight(cardRef, speechScope);

  const [idx, setIdx] = useState(0);
  const [revealedSteps, setRevealedSteps] = useState(1);
  const [autoPlay, setAutoPlay] = useState(false);
  const autoRef = useRef(false);
  autoRef.current = autoPlay;

  // Reset when source markdown changes
  useEffect(() => {
    stopSpeaking();
    setAutoPlay(false);
    setIdx(0);
    setRevealedSteps(1);
  }, [markdown]);

  useEffect(() => () => stopSpeaking(), []);

  const safeIdx = Math.min(idx, Math.max(0, slides.length - 1));
  const slide = slides[safeIdx];

  const stopAuto = useCallback(() => {
    autoRef.current = false;
    setAutoPlay(false);
    stopSpeaking();
  }, []);

  const jumpTo = useCallback(
    (next: number, keepAuto = false) => {
      if (!keepAuto) stopAuto();
      const clamped = Math.max(0, Math.min(slides.length - 1, next));
      setIdx(clamped);
      setRevealedSteps(keepAuto ? 99 : 1);
    },
    [slides.length, stopAuto],
  );

  // Auto-Play loop: speak current slide, then smoothly advance to next slide
  useEffect(() => {
    if (!autoPlay || !slide) return;
    setRevealedSteps(99);
    let cancelled = false;
    speak(
      slide.speech || slide.title,
      () => {
        if (cancelled || !autoRef.current) return;
        if (safeIdx < slides.length - 1) {
          window.setTimeout(() => {
            if (!cancelled && autoRef.current) setIdx((n) => n + 1);
          }, 420);
        } else {
          autoRef.current = false;
          setAutoPlay(false);
        }
      },
      { scope: speechScope },
    );
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [autoPlay, safeIdx, slide, slides.length, speechScope]);

  if (!slide) return <Markdown text={markdown} />;

  const totalSteps = slide.steps.length;
  const shownSteps = Math.min(totalSteps, revealedSteps);
  const hasHiddenSteps = totalSteps > 1 && shownSteps < totalSteps;

  return (
    <div className={`story-view${compact ? ' compact' : ''}`}>
      {/* Segmented Studyflix / Story progress bar */}
      {slides.length > 1 && (
        <div className="story-bars" role="tablist" aria-label="Story-Karten">
          {slides.map((s, i) => (
            <button
              key={i}
              type="button"
              role="tab"
              aria-selected={i === safeIdx}
              title={`${i + 1}. ${s.title}`}
              className={`story-bar${i < safeIdx ? ' done' : i === safeIdx ? ' now' : ''}${autoPlay && i === safeIdx ? ' playing' : ''}`}
              onClick={() => jumpTo(i)}
            />
          ))}
        </div>
      )}

      {/* Main Story Card */}
      <div ref={cardRef} key={safeIdx} className={`story-card kind-${slide.kind}`}>
        <div className="story-card-head">
          <span className={`story-badge kind-${slide.kind}`}>{slide.badge}</span>
          <span className="grow" />
          {canSpeak && (
            <div className="row-gap">
              {slides.length > 1 && (
                <button
                  type="button"
                  className={`btn sm ${autoPlay ? 'primary' : 'outline'}`}
                  title="Erklärfilm-Modus: Piper liest vor und blättert automatisch weiter"
                  onClick={() => {
                    if (autoPlay) stopAuto();
                    else {
                      if (safeIdx >= slides.length - 1) setIdx(0);
                      setAutoPlay(true);
                    }
                  }}
                >
                  {autoPlay ? <IconPause size={13} /> : <IconPlay size={13} />} {autoPlay ? 'Pause' : 'Auto-Play'}
                </button>
              )}
              {!autoPlay && (
                <button
                  type="button"
                  className="icon-btn sm"
                  title="Diese Karte vorlesen"
                  aria-label="Diese Karte vorlesen"
                  onClick={() => speak(slide.speech || slide.title, undefined, { scope: speechScope })}
                >
                  <IconSpeaker size={14} />
                </button>
              )}
            </div>
          )}
        </div>

        <h3 className="story-title">
          <CardContent text={slide.title} className="inline" />
        </h3>

        {slide.body && (
          <div className="story-body">
            <Markdown text={slide.body} />
          </div>
        )}

        {/* Detected misconception vs. reality contrast */}
        {slide.contrast && (
          <div className="br-contrast-card story-contrast" role="region" aria-label="Irrtum vs. Wirklichkeit">
            <div className="br-contrast-col is-myth">
              <span className="br-contrast-head">Irrtum</span>
              <div className="br-contrast-body">
                <Markdown text={slide.contrast.myth} />
              </div>
            </div>
            <div className="br-contrast-col is-reality is-open">
              <span className="br-contrast-head">Tatsächlich</span>
              <div className="br-contrast-body">
                <Markdown text={slide.contrast.reality} />
                {slide.contrast.why && (
                  <div className="br-contrast-why">
                    <Markdown text={slide.contrast.why} />
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Progressive step-by-step reveal */}
        {totalSteps > 0 && (
          <div className="story-steps">
            <ol className="story-step-list">
              {slide.steps.slice(0, shownSteps).map((step, k) => (
                <li key={k} className="story-step-item">
                  <span className="story-step-num">{k + 1}</span>
                  <div className="story-step-text">
                    <Markdown text={step} />
                  </div>
                </li>
              ))}
            </ol>
            {hasHiddenSteps && (
              <div className="row-gap">
                <button
                  type="button"
                  className="btn outline sm"
                  onClick={() => setRevealedSteps((n) => Math.min(totalSteps, n + 1))}
                >
                  Schritt {shownSteps + 1} von {totalSteps} zeigen
                </button>
                <button type="button" className="btn ghost sm" onClick={() => setRevealedSteps(totalSteps)}>
                  Alle zeigen
                </button>
              </div>
            )}
          </div>
        )}

        {/* Colored Studyflix callout boxes */}
        {slide.callouts.length > 0 && (
          <div className={`story-callouts${slide.callouts.length === 2 ? ' two-col' : ''}`}>
            {slide.callouts.map((c, k) => (
              <div key={k} className={`story-callout c-${c.kind}`}>
                <b className="story-callout-label">
                  {CALLOUT_ICON[c.kind]} {c.label}
                </b>
                <Markdown text={c.text} />
              </div>
            ))}
          </div>
        )}

        {/* Story Footer Controls */}
        {slides.length > 1 && (
          <div className="story-foot">
            <button
              type="button"
              className="btn ghost sm"
              disabled={safeIdx === 0}
              onClick={() => jumpTo(safeIdx - 1)}
            >
              <IconChevron size={13} style={{ transform: 'rotate(180deg)' }} /> Zurück
            </button>
            <span className="muted small">
              {safeIdx + 1} / {slides.length}
            </span>
            {safeIdx < slides.length - 1 ? (
              <button
                type="button"
                className="btn primary sm"
                onClick={() => jumpTo(safeIdx + 1)}
              >
                Weiter <IconChevron size={13} />
              </button>
            ) : (
              <button type="button" className="btn outline sm" onClick={() => jumpTo(0)}>
                Von vorn ↺
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
