import { Suspense, lazy, useEffect, useState, type ComponentType } from 'react';
import { watchAquarium } from './components/Aquarium';
import { watchLevelUps } from './lib/uiSound';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { ConsentBanner } from './components/Consent';
import { Toaster } from './components/Jobs';
import { AnkiDropHost } from './components/AnkiDropHost';
import { GlobalSelectEnhancer } from './components/GlobalSelectEnhancer';
import { SparkLayer } from './components/SparkLayer';
import { HistoryTracker } from './lib/navHistory';
import Dashboard from './pages/Dashboard';
import { useStore } from './lib/store';
import { useApplyTheme } from './lib/theme';
import { setFullscreen, setTrayMode } from './lib/desktop';
import { recordRecentItem } from './lib/recentActivity';
import { fmtClock, usePomodoro } from './lib/pomodoro';
import { remaining } from './lib/pomodoroRule';

/** Retries dynamic chunk imports once before failing (recovers from brief HMR/cache glitches). */
function lazyWithRetry<T extends ComponentType<any>>(factory: () => Promise<{ default: T }>) {
  return lazy(() =>
    factory().catch(
      () =>
        new Promise<{ default: T }>((resolve, reject) => {
          window.setTimeout(() => factory().then(resolve, reject), 350);
        }),
    ),
  );
}

const Library = lazyWithRetry(() => import('./pages/Library'));
const Setup = lazyWithRetry(() => import('./pages/Setup'));
const DeckPage = lazyWithRetry(() => import('./pages/Deck'));
const ForgotKey = lazyWithRetry(() => import('./pages/ForgotKey'));
const Settings = lazyWithRetry(() => import('./pages/Settings'));
const Stats = lazyWithRetry(() => import('./pages/Stats'));
const Skills = lazyWithRetry(() => import('./pages/Skills'));
const SkillPage = lazyWithRetry(() => import('./pages/SkillPage'));
const Tools = lazyWithRetry(() => import('./pages/Tools'));
const Planner = lazyWithRetry(() => import('./pages/Planner'));
const ToolPopup = lazyWithRetry(() => import('./pages/ToolPopup'));
const SyncCallback = lazyWithRetry(() => import('./pages/SyncCallback'));
const HomeworkStudio = lazyWithRetry(() => import('./components/tools/HomeworkStudio').then((m) => ({ default: m.HomeworkStudio })));
const ClaveaApp = lazyWithRetry(() => import('./apps/clavea/ClaveaApp'));
const SketchcraftApp = lazyWithRetry(() => import('./apps/sketchcraft/SketchcraftApp'));
const KeyflowApp = lazyWithRetry(() => import('./apps/keyflow/KeyflowApp'));
const ChesslabApp = lazyWithRetry(() => import('./apps/chesslab/ChesslabApp'));

/** First visit: ask for the AI key (skippable) before showing the overview – instead of a login. */
function DashboardGate() {
  const needsSetup = useStore((s) => !s.data.settings.setupDone && !s.apiKey);
  if (needsSetup) return <Setup />;
  return (
    <AppLayout>
      <Dashboard />
    </AppLayout>
  );
}

function useMotionSetting() {
  const on = useStore((s) => s.data.settings.animations);
  useEffect(() => {
    document.documentElement.classList.toggle('no-anim', !on);
  }, [on]);
}

function useFontScaleSetting() {
  const fontScale = useStore((s) => s.data.settings.fontScale);
  useEffect(() => {
    if (fontScale === 'large') {
      document.documentElement.setAttribute('data-font-scale', 'large');
    } else {
      document.documentElement.removeAttribute('data-font-scale');
    }
  }, [fontScale]);
}

/** The to-do list lives in Planner now; old links (also with ?view= or ?todo=) land in that tab. */
function TodosRedirect() {
  const { search } = useLocation();
  const q = new URLSearchParams(search);
  q.set('tab', 'todos');
  return <Navigate to={'/planner?' + q.toString()} replace />;
}

const EXTRA_APPS: readonly { prefix: string; id: string; title: string; sub: string; to: string }[] = [
  { prefix: '/clavea', id: 'clavea', title: 'Clavea Studio', sub: 'Klavier & Musiktheorie', to: '/clavea' },
  { prefix: '/sketchcraft', id: 'sketchcraft', title: 'Sketchcraft Studio', sub: 'Zeichnen & Perspektive', to: '/sketchcraft' },
  { prefix: '/keyflow', id: 'keyflow', title: 'Keyflow Studio', sub: '10-Finger-Tippen & Code', to: '/keyflow' },
  { prefix: '/chesslab', id: 'chesslab', title: 'ChessLab', sub: 'Schach-Akademie & Taktik', to: '/chesslab' },
];

/** Subtle, collapsible floating bridge back to Merkora + live Pomodoro timer inside standalone studio apps. */
function StandaloneAppBridge() {
  const navigate = useNavigate();
  const pomo = usePomodoro();
  const [collapsed, setCollapsed] = useState(false);
  const pomoClock = pomo.running ? fmtClock(remaining(pomo, Date.now())) : null;

  const goMerkora = async (target: string) => {
    await setFullscreen(false).catch(() => undefined);
    navigate(target);
  };

  if (collapsed) {
    return (
      <button
        type="button"
        onClick={() => setCollapsed(false)}
        title="Merkora-Brücke einblenden"
        aria-label="Merkora-Brücke einblenden"
        style={{
          position: 'fixed',
          left: 10,
          bottom: 10,
          zIndex: 950,
          display: 'inline-flex',
          alignItems: 'center',
          gap: 5,
          padding: '4px 9px',
          borderRadius: 999,
          border: '1px solid rgba(255,255,255,0.16)',
          background: 'rgba(15,23,42,0.72)',
          color: '#f1f5f9',
          fontSize: 11,
          fontWeight: 600,
          backdropFilter: 'blur(8px)',
          WebkitBackdropFilter: 'blur(8px)',
          cursor: 'pointer',
          opacity: 0.78,
        }}
      >
        <span>←</span>
        {pomoClock && <span style={{ color: '#5eead4', fontVariantNumeric: 'tabular-nums' }}>{pomoClock}</span>}
      </button>
    );
  }

  return (
    <div
      role="region"
      aria-label="Merkora Schnellbrücke"
      style={{
        position: 'fixed',
        left: 10,
        bottom: 10,
        zIndex: 950,
        display: 'inline-flex',
        alignItems: 'center',
        gap: 6,
        padding: '4px 6px 4px 10px',
        borderRadius: 999,
        border: '1px solid rgba(255,255,255,0.16)',
        background: 'rgba(15,23,42,0.78)',
        color: '#f8fafc',
        fontSize: 12,
        fontWeight: 600,
        boxShadow: '0 4px 14px rgba(0,0,0,0.22)',
        backdropFilter: 'blur(10px)',
        WebkitBackdropFilter: 'blur(10px)',
      }}
    >
      <button
        type="button"
        onClick={() => void goMerkora('/dashboard')}
        title="Zurück zu Merkora"
        style={{
          background: 'transparent',
          border: 0,
          color: 'inherit',
          font: 'inherit',
          padding: '2px 4px',
          cursor: 'pointer',
          display: 'inline-flex',
          alignItems: 'center',
          gap: 4,
        }}
      >
        <span aria-hidden="true">←</span>
        <span>Merkora</span>
      </button>
      {pomoClock && (
        <button
          type="button"
          onClick={() => void goMerkora('/tools')}
          title="Pomodoro läuft – zu Merkora Tools"
          style={{
            background: 'rgba(20,184,166,0.22)',
            border: '1px solid rgba(94,234,212,0.35)',
            color: '#99f6e4',
            borderRadius: 999,
            padding: '2px 8px',
            fontSize: 11,
            fontWeight: 700,
            fontVariantNumeric: 'tabular-nums',
            cursor: 'pointer',
          }}
        >
          ⏱ {pomoClock}
        </button>
      )}
      <button
        type="button"
        onClick={() => setCollapsed(true)}
        title="Brücke minimieren"
        aria-label="Merkora-Brücke minimieren"
        style={{
          background: 'transparent',
          border: 0,
          color: 'rgba(248,250,252,0.65)',
          fontSize: 13,
          lineHeight: 1,
          padding: '2px 5px',
          cursor: 'pointer',
          borderRadius: 999,
        }}
      >
        ×
      </button>
    </div>
  );
}

export default function App() {
  useMotionSetting();
  useFontScaleSetting();
  useApplyTheme();
  const location = useLocation();
  const isPopup = location.pathname.startsWith('/popup/');
  useEffect(() => {
    if (isPopup) return;
    watchLevelUps();
    watchAquarium();
  }, [isPopup]);
  const activeExtraApp = EXTRA_APPS.find((a) => location.pathname.startsWith(a.prefix));
  useEffect(() => {
    if (!activeExtraApp) return;
    recordRecentItem({
      kind: 'tool',
      id: activeExtraApp.id,
      title: activeExtraApp.title,
      sub: activeExtraApp.sub,
      to: activeExtraApp.to,
    });
  }, [activeExtraApp]);
  const inStandalone = !!activeExtraApp || isPopup;
  const trayOnClose = useStore((s) => s.data.settings.trayOnClose);
  useEffect(() => {
    if (!isPopup) void setTrayMode(!!trayOnClose);
  }, [isPopup, trayOnClose]);
  return (
    <>
      <Suspense
        fallback={
          <div className="page page-skel" aria-busy="true" aria-label="Inhalt wird geladen">
            <div className="skel-bar lg" />
            <div className="skel-bar md" />
            <div className="skel-grid">
              <div className="skel-card" />
              <div className="skel-card" />
            </div>
          </div>
        }
      >
        <Routes>
          <Route path="/" element={<Setup />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
          <Route path="/forgot-password" element={<ForgotKey />} />
          <Route path="/dashboard" element={<DashboardGate />} />
          <Route path="/library" element={<AppLayout><Library /></AppLayout>} />
          <Route path="/library/:ws" element={<AppLayout><Library /></AppLayout>} />
          <Route path="/library/:ws/:course" element={<AppLayout><Library /></AppLayout>} />
          <Route path="/library/:ws/:course/:deck" element={<AppLayout><DeckPage /></AppLayout>} />
          <Route path="/settings" element={<AppLayout><Settings /></AppLayout>} />
          <Route path="/calendar" element={<Navigate to="/planner?tab=calendar" replace />} />
          <Route path="/planner" element={<AppLayout><Planner /></AppLayout>} />
          <Route path="/stats" element={<AppLayout><Stats /></AppLayout>} />
          <Route path="/skills" element={<AppLayout><Skills /></AppLayout>} />
          <Route path="/todos" element={<TodosRedirect />} />
          <Route path="/skills/:id" element={<AppLayout><SkillPage /></AppLayout>} />
          <Route path="/homework" element={<AppLayout><div className="page wide"><HomeworkStudio /></div></AppLayout>} />
          <Route path="/tools" element={<AppLayout><Tools /></AppLayout>} />
          <Route path="/popup/:toolId" element={<ToolPopup />} />
          <Route path="/clavea" element={<ClaveaApp />} />
          <Route path="/sketchcraft" element={<SketchcraftApp />} />
          <Route path="/keyflow" element={<KeyflowApp />} />
          <Route path="/chesslab" element={<ChesslabApp />} />
          <Route path="/sync-callback" element={<SyncCallback />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
      <GlobalSelectEnhancer />
      {!isPopup && <HistoryTracker />}
      <SparkLayer />
      {activeExtraApp && <StandaloneAppBridge />}
      {!inStandalone && (
        <>
          <ConsentBanner />
          <Toaster />
          <AnkiDropHost />
        </>
      )}
    </>
  );
}
