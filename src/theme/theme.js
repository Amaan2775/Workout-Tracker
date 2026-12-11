import { createTheme } from '@mui/material/styles';

// Bordeaux (dark): bordeaux 60 / stone grey 30 / lime 10.  Oat (light): oat 60 / forest 30 / tomato 10.
const PALETTES = {
  bordeaux: {
    mode: 'dark',
    primary: { main: '#D4FF1A', contrastText: '#1A2000' },
    secondary: { main: '#A9A6A1', contrastText: '#241017' },
    background: { default: '#4A1824', paper: '#5A2230' },
    surfaceHigh: '#692C3A',
    text: { primary: '#F5ECEE', secondary: '#D8C7CB', disabled: '#BFA6AD' },
    divider: 'rgba(245, 236, 238, 0.16)',
    success: { main: '#5DB88F' },
    warning: { main: '#D9A441' },
    error: { main: '#FF8A7A', contrastText: '#2A0A06' },
    accentText: '#D4FF1A'
  },
  oat: {
    mode: 'light',
    primary: { main: '#F2462E', contrastText: '#1A0805' },
    secondary: { main: '#1D4A35', contrastText: '#F7F1E8' },
    background: { default: '#EEE5DA', paper: '#F7F1E8' },
    surfaceHigh: '#E5DACC',
    text: { primary: '#14281F', secondary: '#1D4A35', disabled: '#4F6258' },
    divider: 'rgba(29, 74, 53, 0.16)',
    success: { main: '#2F8A63' },
    warning: { main: '#9A6A0C' },
    error: { main: '#B3281B', contrastText: '#FFFFFF' },
    accentText: '#BF2A14'
  }
};

const font = "'Geist Variable', 'Geist', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const mono = "'Geist Mono Variable', 'Geist Mono', ui-monospace, Menlo, Consolas, monospace";

export function makeTheme(name) {
  const p = PALETTES[name] || PALETTES.bordeaux;
  return createTheme({
    palette: {
      mode: p.mode,
      primary: p.primary, secondary: p.secondary, background: p.background,
      text: p.text, divider: p.divider, success: p.success, warning: p.warning, error: p.error,
      surfaceHigh: p.surfaceHigh, accentText: p.accentText
    },
    shape: { borderRadius: 16 },
    typography: {
      fontFamily: font,
      fontWeightMedium: 500,
      h1: { fontSize: '2rem', fontWeight: 600, letterSpacing: '-0.02em' },
      h2: { fontSize: '1.5rem', fontWeight: 600, letterSpacing: '-0.02em' },
      h3: { fontSize: '1.25rem', fontWeight: 600 },
      h4: { fontSize: '1.125rem', fontWeight: 600 },
      h5: { fontSize: '1rem', fontWeight: 600 },
      h6: { fontSize: '0.9375rem', fontWeight: 600 },
      button: { textTransform: 'none', fontWeight: 600 },
      mono: { fontFamily: mono, fontVariantNumeric: 'tabular-nums' }
    },
    components: {
      MuiCssBaseline: { styleOverrides: { body: { backgroundColor: p.background.default } } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: { root: { borderRadius: 999, minHeight: 40, paddingInline: 20 }, sizeLarge: { minHeight: 52, fontSize: '1rem' }, sizeSmall: { minHeight: 36 } }
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 14 } } },
      MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none', backgroundColor: p.background.paper, borderRadius: 24 } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 28, backgroundColor: p.background.paper } } },
      MuiTextField: { defaultProps: { size: 'small', variant: 'outlined' } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 14 }, input: { fontFamily: 'inherit' } } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiChip: { styleOverrides: { root: { borderRadius: 10, fontWeight: 500 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } } },
      MuiToggleButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 999, paddingInline: 16 } } },
      MuiBottomNavigation: { styleOverrides: { root: { backgroundColor: p.surfaceHigh, height: 72 } } },
      MuiBottomNavigationAction: { styleOverrides: { root: { minWidth: 56, '&.Mui-selected': { color: p.accentText } }, label: { fontSize: '0.75rem', '&.Mui-selected': { fontSize: '0.75rem' } } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundColor: p.background.paper, backgroundImage: 'none', borderRight: `1px solid ${p.divider}` } } },
      MuiTableCell: { styleOverrides: { root: { borderColor: p.divider } } }
    }
  });
}

export const MONO = mono;
