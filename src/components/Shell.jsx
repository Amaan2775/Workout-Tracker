import Box from '@mui/material/Box';
import Drawer from '@mui/material/Drawer';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import IconButton from '@mui/material/IconButton';
import Paper from '@mui/material/Paper';
import BottomNavigation from '@mui/material/BottomNavigation';
import BottomNavigationAction from '@mui/material/BottomNavigationAction';
import { useUI } from '../context/UIContext.jsx';
import Icon from './Icon.jsx';

export const DRAWER_WIDTH = 256;

const NAV = [
  { page: 'dashboard', icon: 'home', label: 'Dashboard', short: 'Home' },
  { page: 'workouts', icon: 'clipboard-list', label: 'Workouts', short: 'Workouts' },
  { page: 'library', icon: 'book-open', label: 'Library', short: 'Library' },
  { page: 'progress', icon: 'bar-chart', label: 'Progress', short: 'Progress' },
  { page: 'profile', icon: 'person', label: 'Profile', short: 'Profile' },
  { page: 'settings', icon: 'settings', label: 'Settings', short: 'Settings' }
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
  const { page, setPage } = useUI();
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
      <Box sx={{ mt: 'auto', p: 1 }}><ThemeToggle id="sidebar-theme-toggle" /></Box>
    </Drawer>
  );
}

export function BottomNav() {
  const { page, setPage } = useUI();
  return (
    <Paper elevation={0} component="nav" aria-label="Main" square sx={{
      display: { xs: 'block', md: 'none' }, position: 'fixed', left: 0, right: 0, bottom: 0, zIndex: 1100,
      borderTop: 1, borderColor: 'divider', pb: 'env(safe-area-inset-bottom)', bgcolor: 'surfaceHigh'
    }}>
      <BottomNavigation value={page} onChange={(_, v) => setPage(v)} showLabels sx={{ bgcolor: 'transparent' }}>
        {NAV.map(n => (
          <BottomNavigationAction key={n.page} value={n.page} label={n.short} data-page={n.page}
            className="bottom-nav-item" icon={<Icon name={n.icon} size={24} />} />
        ))}
      </BottomNavigation>
    </Paper>
  );
}
