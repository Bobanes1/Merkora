import { Suspense, lazy, useEffect, type ComponentType } from 'react';
import { watchAquarium } from './components/Aquarium';
import { watchLevelUps } from './lib/uiSound';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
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
import { setTrayMode } from './lib/desktop';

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
  const inStandalone =
    location.pathname.startsWith('/clavea') ||
    location.pathname.startsWith('/sketchcraft') ||
    location.pathname.startsWith('/keyflow') ||
    location.pathname.startsWith('/chesslab') ||
    isPopup;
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
