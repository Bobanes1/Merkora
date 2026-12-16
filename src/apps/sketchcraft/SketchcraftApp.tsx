/**
 * Sketchcraft Studio – Standalone Fullscreen Drawing, Perspective & Stylus Academy (100% independent of Merkora):
 * - Own route (/sketchcraft) outside Merkora's AppLayout
 * - Supports Apple Pencil / S-Pen / Wacom pressure + Mouse/Trackpad smoothing
 * - 5-Stage Drawing Path (20 lessons + Auto-Advance), 1/2/3-Pt Perspective & 3D Light Lab, Timed Gesture Warmup, 3-Layer Atelier
 */
import { useEffect, useState } from 'react';
import { useGoBack } from '../../lib/navHistory';
import { IconClose } from '../../components/Icons';
import { SketchcraftLogo } from '../../components/StudioLogos';
import { setFullscreen } from '../../lib/desktop';
import { AtelierView } from './AtelierView';
import { GestureTrainerView } from './GestureTrainerView';
import { PerspectiveLightLab } from './PerspectiveLightLab';
import { SketchCurriculumView } from './SketchCurriculumView';
import { useSketchStore } from './sketchStore';
import './sketchcraft.css';

type StudioTab = 'learn' | 'lab' | 'gesture' | 'atelier';

const TABS: { id: StudioTab; label: string }[] = [
  { id: 'learn', label: 'Lernen' },
  { id: 'lab', label: 'Perspektive & Licht' },
  { id: 'gesture', label: 'Gesture-Warmup' },
  { id: 'atelier', label: 'Freies Atelier' },
];

export default function SketchcraftApp() {
  const goBack = useGoBack('/tools');
  const state = useSketchStore();
  const [tab, setTab] = useState<StudioTab>('learn');
  const [isFs, setIsFs] = useState(() => Boolean(typeof document !== 'undefined' && document.fullscreenElement));

  useEffect(() => {
    document.title = 'Sketchcraft Studio – Zeichen-, Perspektiv- & Stift-Akademie';
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    const onFsChange = () => setIsFs(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
      document.removeEventListener('fullscreenchange', onFsChange);
    };
  }, []);

  const toggleFullscreen = async () => {
    const next = !isFs;
    setIsFs(next);
    await setFullscreen(next);
  };

  const exitApp = async () => {
    await setFullscreen(false);
    goBack();
  };

  return (
    <div className="sketchcraft-root">
      <header className="sc-topbar">
        <div className="sc-brand">
          <SketchcraftLogo size={32} className="sc-logo-svg" />
          <div>
            <b>Sketchcraft</b>
            <small>Atelier</small>
          </div>
        </div>

        <nav className="sc-nav" role="tablist" aria-label="Sketchcraft Bereiche">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={tab === t.id}
              className={`sc-nav-btn${tab === t.id ? ' on' : ''}`}
              onClick={() => setTab(t.id)}
            >
              {t.label}
            </button>
          ))}
        </nav>

        <div className="sc-top-right">
          <span className="sc-badge">
            Serie: {state.practiceLog.streakDays} T. · {state.practiceLog.totalStrokes} Striche
          </span>
          <button type="button" className="sc-btn ghost sm" onClick={() => void toggleFullscreen()}>
            {isFs ? 'Fenster' : 'Vollbild'}
          </button>
          <button type="button" className="sc-btn ghost sm" onClick={() => void exitApp()}>
            <IconClose size={14} /> Beenden
          </button>
        </div>
      </header>

      <main className="sc-main">
        {tab === 'learn' && (
          <SketchCurriculumView settings={state.settings} lessonStars={state.lessonStars} />
        )}
        {tab === 'lab' && <PerspectiveLightLab settings={state.settings} />}
        {tab === 'gesture' && <GestureTrainerView settings={state.settings} />}
        {tab === 'atelier' && <AtelierView settings={state.settings} gallery={state.gallery} />}
      </main>
    </div>
  );
}
