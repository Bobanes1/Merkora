import { Suspense, lazy, useEffect } from 'react';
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
import Library from './pages/Library';
import Setup from './pages/Setup';
import { useStore } from './lib/store';
import { useApplyTheme } from './lib/theme';
import { setTrayMode } from './lib/desktop';

const DeckPage = lazy(() => import('./pages/Deck'));
const ForgotKey = lazy(() => import('./pages/ForgotKey'));
const Settings = lazy(() => import('./pages/Settings'));
const Stats = lazy(() => import('./pages/Stats'));
const Skills = lazy(() => import('./pages/Skills'));
const SkillPage = lazy(() => import('./pages/SkillPage'));
const Tools = lazy(() => import('./pages/Tools'));
const Planner = lazy(() => import('./pages/Planner'));
const ToolPopup = lazy(() => import('./pages/ToolPopup'));
const SyncCallback = lazy(() => import('./pages/SyncCallback'));
const HomeworkStudio = lazy(() => import('./components/tools/HomeworkStudio').then((m) => ({ default: m.HomeworkStudio })));
const ClaveaApp = lazy(() => import('./apps/clavea/ClaveaApp'));
const SketchcraftApp = lazy(() => import('./apps/sketchcraft/SketchcraftApp'));
const KeyflowApp = lazy(() => import('./apps/keyflow/KeyflowApp'));
const ChesslabApp = lazy(() => import('./apps/chesslab/ChesslabApp'));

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

/** The to-do list lives in Planner now; old links (also with ?view= or ?todo=) land in that tab. */
function TodosRedirect() {
  const { search } = useLocation();
  const q = new URLSearchParams(search);
  q.set('tab', 'todos');
  return <Navigate to={'/planner?' + q.toString()} replace />;
}

export default function App() {
  useMotionSetting();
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
          <Route path="/calendar" element={<Navigate to="/planner?tab=semester" replace />} />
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
