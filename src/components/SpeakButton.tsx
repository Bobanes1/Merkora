import { useEffect, useRef, useState } from 'react';
import { speak, stopSpeaking, useCanSpeak } from '../lib/speech';
import { isSpeechLang } from '../lib/speechLang';
import { IconSpeaker, IconStop } from './Icons';

/** Read aloud / stop. Not shown on devices without a voice. */
export function SpeakButton({
  text,
  label = 'Vorlesen',
  className = 'icon-btn',
  withText = false,
  scope,
  lang,
}: {
  text: string | string[];
  label?: string;
  className?: string;
  withText?: boolean;
  scope?: string;
  lang?: string;
}) {
  const can = useCanSpeak();
  const [on, setOn] = useState(false);
  const onRef = useRef(false);
  onRef.current = on;

  // Stop when the content changes or the button unmounts (uses ref to avoid stale `on` closure)
  const key = Array.isArray(text) ? text.join('\n') : text;
  useEffect(() => {
    return () => {
      if (onRef.current) {
        onRef.current = false;
        stopSpeaking();
      }
    };
  }, [key]);

  useEffect(() => {
    setOn(false);
  }, [key]);

  if (!can) return null;
  const resolvedLang = lang && isSpeechLang(lang) ? lang : undefined;
  const toggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (on) {
      onRef.current = false;
      stopSpeaking();
      setOn(false);
    } else {
      onRef.current = true;
      setOn(true);
      const override = scope || resolvedLang ? { ...(scope ? { scope } : {}), ...(resolvedLang ? { lang: resolvedLang } : {}) } : undefined;
      speak(
        text,
        () => {
          onRef.current = false;
          setOn(false);
        },
        override,
      );
    }
  };
  return (
    <button type="button" className={className} aria-label={on ? 'Vorlesen stoppen' : label} title={on ? 'Stopp' : label} aria-pressed={on} onClick={toggle}>
      {on ? <IconStop size={withText ? 15 : 16} /> : <IconSpeaker size={withText ? 15 : 16} />}
      {withText && <> {on ? 'Stopp' : label}</>}
    </button>
  );
}
