import { useEffect } from 'react';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { UIProvider, useUI } from './context/UIContext.jsx';
import { makeTheme } from './theme/theme.js';
import { getActiveSession } from './lib/storage.js';
import { BottomNav, Sidebar } from './components/Shell.jsx';
import { ConfirmDialog, Onboarding, RestTimerOverlay, Toasts } from './components/Overlays.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Workouts from './pages/Workouts.jsx';
import Library from './pages/Library.jsx';
import Progress from './pages/Progress.jsx';
import Settings from './pages/Settings.jsx';
import Profile from './pages/Profile.jsx';

const PAGES = { dashboard: Dashboard, workouts: Workouts, library: Library, progress: Progress, profile: Profile, settings: Settings };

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
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <Box component="main" sx={{
        flex: 1, minWidth: 0, maxWidth: 1200, mx: 'auto', width: '100%',
        p: { xs: 2, md: 4 },
        pt: { xs: 'calc(16px + env(safe-area-inset-top))', md: 4 },
        pb: { xs: 'calc(96px + env(safe-area-inset-bottom))', md: 4 }
      }}>
        <ErrorBoundary resetKey={page}><Page key={page} /></ErrorBoundary>
      </Box>
      <BottomNav />
      <Toasts />
      <ConfirmDialog />
      <RestTimerOverlay />
      <Onboarding />
    </Box>
  );
}

function Themed() {
  const { theme } = useUI();
  return (
    <ThemeProvider theme={makeTheme(theme)}>
      <CssBaseline enableColorScheme />
      <Shell />
    </ThemeProvider>
  );
}

export default function App() {
  return <UIProvider><Themed /></UIProvider>;
}
