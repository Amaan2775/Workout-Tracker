import { useLayoutEffect, useRef, useState } from 'react';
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

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

function NavTab({ n, page, setPage }) {
  const on = page === n.page;
  return (
    <Box component="button" type="button" data-page={n.page} className="bottom-nav-item" aria-label={n.label} title={n.label}
      aria-current={on ? 'page' : undefined} onClick={() => setPage(n.page)}
      sx={{
        all: 'unset', boxSizing: 'border-box', cursor: 'pointer', position: 'relative', minWidth: 0, height: 48,
        borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: '2px',
        WebkitTapHighlightColor: 'transparent', userSelect: 'none', color: on ? 'primaryContainer.contrastText' : 'text.secondary',
        transition: `color 300ms ${EASE}`,
        '&:active > *': { transform: 'scale(0.9)' },
        '& > *': { transition: `transform 100ms ease-out` },
        '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', '& > *': { transition: 'none' } }
      }}>
      <Icon name={n.icon} size={20} />
      <Box component="span" sx={{ fontSize: 12, fontWeight: 500, whiteSpace: 'nowrap' }}>{n.label}</Box>
    </Box>
  );
}

export function BottomNav() {
  const ui = useUI();
  const { page, setPage } = ui;
  const active = !!useData().activeSession;
  const navRef = useRef(null);
  const [pill, setPill] = useState(null); // position of the gliding highlight

  useLayoutEffect(() => {
    const measure = () => {
      const tab = navRef.current && navRef.current.querySelector(`[data-page="${page}"]`);
      if (tab && tab.offsetWidth) setPill({ x: tab.offsetLeft, w: tab.offsetWidth });
    };
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [page]);

  if (page === 'workout') return null;
  const [l1, l2, r1, r2] = NAV;
  const label = active ? 'Resume workout' : 'Start workout';
  return (
    <Box component="nav" ref={navRef} aria-label="Main" sx={{
      display: { xs: 'grid', md: 'none' }, gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', alignItems: 'center', gap: 0.5,
      position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1100, px: 1, pt: 0.5, pb: 'calc(12px + env(safe-area-inset-bottom))',
      bgcolor: 'background.paper', borderTop: 1, borderColor: 'divider'
    }}>
      {pill && (
        <Box aria-hidden="true" sx={{
          position: 'absolute', left: 0, top: 4, height: 48, width: pill.w, borderRadius: 3, bgcolor: 'primaryContainer.main',
          transform: `translateX(${pill.x}px)`, transition: `transform 420ms ${EASE}`,
          '@media (prefers-reduced-motion: reduce)': { transition: 'none' }
        }} />
      )}
      <NavTab n={l1} page={page} setPage={setPage} />
      <NavTab n={l2} page={page} setPage={setPage} />
      <IconButton id="nav-start" aria-label={label} title={label} onClick={() => startFromNav(ui)}
        sx={{
          width: 48, height: 48, justifySelf: 'center', borderRadius: '50%', bgcolor: 'primary.main', color: 'primary.contrastText',
          '&:hover': { bgcolor: 'primary.main', filter: 'brightness(1.08)' }
        }}>
        <Icon name="play" size={24} />
      </IconButton>
      <NavTab n={r1} page={page} setPage={setPage} />
      <NavTab n={r2} page={page} setPage={setPage} />
    </Box>
  );
}
