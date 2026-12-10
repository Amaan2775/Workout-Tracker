import { useEffect } from 'react';
import { UIProvider, useUI } from './context/UIContext.jsx';
import { getActiveSession } from './lib/storage.js';
import { BottomNav, Sidebar } from './components/Shell.jsx';
import { ConfirmDialog, Onboarding, RestTimerOverlay, Toasts } from './components/Overlays.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Workouts from './pages/Workouts.jsx';
import Library from './pages/Library.jsx';
import Progress from './pages/Progress.jsx';
import Settings from './pages/Settings.jsx';

const PAGES = { dashboard: Dashboard, workouts: Workouts, library: Library, progress: Progress, settings: Settings };

function Shell() {
  const { page, setPage, setWorkoutsTab, showConfirm } = useUI();
  const Page = PAGES[page] || Dashboard;

  // Offer to resume an unfinished workout once on startup
  useEffect(() => {
    const active = getActiveSession();
    if (!active) return;
    showConfirm('Resume workout', `You have an active ${active.routineName} workout. Would you like to resume?`,
      () => { setPage('workouts'); setWorkoutsTab('session'); }, 'Resume', false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => { window.scrollTo(0, 0); }, [page]);

  return (
    <div className="app-layout">
      <Sidebar />
      <main className="main-content"><Page key={page} /></main>
      <BottomNav />
      <Toasts />
      <ConfirmDialog />
      <RestTimerOverlay />
      <Onboarding />
    </div>
  );
}

export default function App() {
  return <UIProvider><Shell /></UIProvider>;
}
