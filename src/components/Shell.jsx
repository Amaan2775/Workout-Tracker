import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Button from '@mui/material/Button';
import { useUI } from '../context/UIContext.jsx';
import Icon from './Icon.jsx';
import { useData } from '../lib/useData.js';
import { getActiveSession, getAllData } from '../lib/storage.js';
import { suggestRoutine } from '../lib/suggestions.js';
import { startWorkout } from '../lib/startWorkout.js';

export const DRAWER_WIDTH = 256;

const NAV = [
  { page: 'today', icon: 'home', label: 'Today' },
  { page: 'routines', icon: 'clipboard-list', label: 'Routines' },
  { page: 'progress', icon: 'bar-chart', label: 'Progress' },
  { page: 'me', icon: 'person', label: 'Me' }
];

export function ThemeToggle({ id }) {
  const { theme, toggleTheme } = useUI();
  return (
    <IconButton id={id} title="Change theme" aria-label="Change theme" onClick={toggleTheme}
      sx={{ bgcolor: 'action.hover' }}>
      <Icon name={theme === 'oat' ? 'sun' : 'moon'} />
    </IconButton>
  );
}

export function Sidebar() {
  const ui = useUI();
  const { page, setPage } = ui;
  useData();
  return (
    <Drawer variant="permanent" sx={{
      display: { xs: 'none', md: 'block' }, width: DRAWER_WIDTH, flexShrink: 0,
      '& .MuiDrawer-paper': { width: DRAWER_WIDTH, boxSizing: 'border-box', p: 2 }
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 1.5, py: 2 }}>
        <Box sx={{ width: 40, height: 40, borderRadius: 3, bgcolor: 'primary.main', color: 'primary.contrastText', display: 'grid', placeItems: 'center' }}>
          <Icon name="dumbbell" size={22} />
        </Box>
        <Typography variant="h5">Workout Tracker</Typography>
      </Box>
      <List component="nav" aria-label="Main" sx={{ display: 'flex', flexDirection: 'column', gap: 0.5, mt: 1 }}>
        {NAV.map(n => (
          <ListItemButton key={n.page} data-page={n.page} className="sidebar-nav-item" selected={page === n.page}
            onClick={() => setPage(n.page)} aria-current={page === n.page ? 'page' : undefined}
            sx={{
              borderRadius: 999, minHeight: 48,
              '&.Mui-selected': { bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.main' } },
              '&.Mui-selected .MuiListItemIcon-root': { color: 'primary.contrastText' }
            }}>
            <ListItemIcon sx={{ minWidth: 40, color: 'inherit' }}><Icon name={n.icon} /></ListItemIcon>
            <ListItemText primary={n.label} slotProps={{ primary: { fontWeight: 600, fontSize: 15 } }} />
          </ListItemButton>
        ))}
      </List>
      <Button variant="contained" size="large" startIcon={<Icon name="play" />} onClick={() => startFromNav(ui)} sx={{ mt: 2, minHeight: 52 }}>
        {getActiveSession() ? 'Resume workout' : 'Start workout'}
      </Button>
      <Box sx={{ mt: 'auto', p: 1 }}><ThemeToggle id="sidebar-theme-toggle" /></Box>
    </Drawer>
  );
}

// Start (or resume) from anywhere: resume the active session, else next routine, else empty workout.
function startFromNav(ui) {
  if (getActiveSession()) { ui.setPage('workout'); return; }
  const { routines, sessions } = getAllData();
  const next = suggestRoutine(routines, sessions);
  startWorkout(ui, next ? next.routine : null);
}

function NavTab({ n, page, setPage }) {
  const on = page === n.page;
  return (
    <Box component="button" type="button" data-page={n.page} className="bottom-nav-item" aria-label={n.label} title={n.label}
      aria-current={on ? 'page' : undefined} onClick={() => setPage(n.page)}
      sx={{
        all: 'unset', boxSizing: 'border-box', cursor: 'pointer', flex: 1, minHeight: 56, display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '4px', color: on ? 'text.primary' : 'text.secondary',
        borderRadius: 999, '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main' }
      }}>
      <Icon name={n.icon} size={26} />
      <Box sx={{ width: 5, height: 5, borderRadius: '50%', bgcolor: on ? 'primary.main' : 'transparent' }} />
    </Box>
  );
}

export function BottomNav() {
  const ui = useUI();
  const { page, setPage } = ui;
  const active = !!useData().activeSession;
  if (page === 'workout') return null;
  const BTN = 64;
  const [l1, l2, r1, r2] = NAV;
  return (
    <Box component="nav" aria-label="Main" sx={{
      display: { xs: 'block', md: 'none' }, position: 'fixed', left: 16, right: 16, zIndex: 1100,
      bottom: 'calc(12px + env(safe-area-inset-bottom))', height: 64, maxWidth: 480, mx: 'auto'
    }}>
      <Box sx={{
        position: 'absolute', inset: 0, borderRadius: 999, bgcolor: 'surfaceHigh', boxShadow: '0 6px 20px rgba(0,0,0,.28)',
        // notch cut out around the center button
        WebkitMask: `radial-gradient(circle ${BTN / 2 + 8}px at 50% 0, transparent 98%, #000 100%)`,
        mask: `radial-gradient(circle ${BTN / 2 + 8}px at 50% 0, transparent 98%, #000 100%)`
      }} />
      <Box sx={{ position: 'relative', height: '100%', display: 'flex', alignItems: 'center', px: 1 }}>
        <NavTab n={l1} page={page} setPage={setPage} />
        <NavTab n={l2} page={page} setPage={setPage} />
        <Box sx={{ width: BTN + 8, flexShrink: 0 }} />
        <NavTab n={r1} page={page} setPage={setPage} />
        <NavTab n={r2} page={page} setPage={setPage} />
      </Box>
      <IconButton id="nav-start" aria-label={active ? 'Resume workout' : 'Start workout'} title={active ? 'Resume workout' : 'Start workout'}
        onClick={() => startFromNav(ui)}
        sx={{
          position: 'absolute', left: '50%', top: -BTN / 2 + 4, width: BTN, height: BTN, ml: `${-BTN / 2}px`, borderRadius: '50%', boxShadow: '0 4px 14px rgba(0,0,0,.35)',
          bgcolor: 'primary.main', color: 'primary.contrastText', '&:hover': { bgcolor: 'primary.main', filter: 'brightness(1.08)' }
        }}>
        <Icon name="play" size={30} />
      </IconButton>
    </Box>
  );
}
