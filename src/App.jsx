import { useEffect } from 'react';
import Box from '@mui/material/Box';
import CssBaseline from '@mui/material/CssBaseline';
import { ThemeProvider } from '@mui/material/styles';
import { UIProvider, useUI } from './context/UIContext.jsx';
import { makeTheme } from './theme/theme.js';
import { getActiveSession } from './lib/storage.js';
import { BottomNav, Sidebar } from './components/Shell.jsx';
import { ConfirmDialog, RestTimerOverlay, Toasts } from './components/Overlays.jsx';
import ErrorBoundary from './components/ErrorBoundary.jsx';
import Today from './pages/Today.jsx';
import Routines from './pages/Routines.jsx';
import Workout from './pages/Workout.jsx';
import Me from './pages/Me.jsx';
import Progress from './pages/Progress.jsx';

const PAGES = { today: Today, routines: Routines, workout: Workout, progress: Progress, me: Me };

function Shell() {
  const { page, setPage, showConfirm } = useUI();
  const Page = PAGES[page] || Today;

  // Offer to resume an unfinished workout once on startup
  useEffect(() => {
    const active = getActiveSession();
    if (!active) return;
    showConfirm('Resume workout', `You have an active ${active.routineName} workout. Would you like to resume?`,
      () => setPage('workout'), 'Resume', false);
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
        pb: { xs: page === 'workout' ? 'calc(120px + env(safe-area-inset-bottom))' : 'calc(112px + env(safe-area-inset-bottom))', md: page === 'workout' ? 16 : 4 }
      }}>
        <ErrorBoundary resetKey={page}><Page key={page} /></ErrorBoundary>
      </Box>
      <BottomNav />
      <Toasts />
      <ConfirmDialog />
      <RestTimerOverlay />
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
