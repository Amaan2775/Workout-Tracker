import { createTheme } from '@mui/material/styles';

// "Swiss Grid, soft border": flat surfaces, 1px hairlines, one cobalt accent, no shadows.
// Keys 'bordeaux' (dark) and 'oat' (light) are historical; they stay so saved theme settings still work.
const PALETTES = {
  bordeaux: {
    mode: 'dark',
    primary: { main: '#60A5FA', contrastText: '#081E4A' },
    primaryContainer: { main: '#1E3A8A', contrastText: '#DBEAFE' },
    secondary: { main: '#94A3B8', contrastText: '#0F172A' },
    background: { default: '#0F1115', paper: '#161920' },
    surfaceHigh: '#1D212B',
    text: { primary: '#F1F3F7', secondary: '#A3AAB8', disabled: '#6B7280' },
    divider: '#2C3240',
    success: { main: '#4ADE80', contrastText: '#052E16' },
    warning: { main: '#FBBF24', contrastText: '#451A03' },
    error: { main: '#F87171', contrastText: '#450A0A' },
    accentText: '#60A5FA'
  },
  oat: {
    mode: 'light',
    primary: { main: '#1D4ED8', contrastText: '#FFFFFF' },
    primaryContainer: { main: '#DBEAFE', contrastText: '#1E3A8A' },
    secondary: { main: '#475569', contrastText: '#FFFFFF' },
    background: { default: '#F4F5F7', paper: '#FFFFFF' },
    surfaceHigh: '#ECEEF2',
    text: { primary: '#111318', secondary: '#474D59', disabled: '#6B7280' },
    divider: '#D4D8E0',
    success: { main: '#15803D', contrastText: '#FFFFFF' },
    warning: { main: '#B45309', contrastText: '#FFFFFF' },
    error: { main: '#B91C1C', contrastText: '#FFFFFF' },
    accentText: '#1D4ED8'
  }
};

const font = "'Instrument Sans Variable', 'Instrument Sans', system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif";
const mono = "'Red Hat Mono Variable', 'Red Hat Mono', ui-monospace, Menlo, Consolas, monospace";

export function makeTheme(name) {
  const p = PALETTES[name] || PALETTES.bordeaux;
  return createTheme({
    palette: p,
    // sx borderRadius numbers are multiples of this: 2 = 8px, 3 = 12px, 4 = 16px
    shape: { borderRadius: 4 },
    typography: {
      fontFamily: font,
      fontWeightMedium: 500,
      h1: { fontSize: '1.75rem', lineHeight: 1.15, fontWeight: 700, letterSpacing: '-0.5px' },
      h2: { fontSize: '1.375rem', lineHeight: 1.27, fontWeight: 700, letterSpacing: '-0.3px' },
      h3: { fontSize: '1.375rem', lineHeight: 1.27, fontWeight: 700, letterSpacing: '-0.3px' },
      h4: { fontSize: '1.125rem', fontWeight: 600, letterSpacing: '-0.2px' },
      h5: { fontSize: '0.9375rem', fontWeight: 600 },
      h6: { fontSize: '0.9375rem', fontWeight: 600 },
      body1: { fontSize: '0.9375rem', lineHeight: 1.47 },
      body2: { fontSize: '0.875rem', lineHeight: 1.43 },
      button: { textTransform: 'none', fontWeight: 600 },
      mono: { fontFamily: mono, fontVariantNumeric: 'tabular-nums' }
    },
    transitions: { duration: { enteringScreen: 200, leavingScreen: 200 } },
    components: {
      MuiCssBaseline: { styleOverrides: { body: { backgroundColor: p.background.default } } },
      MuiButton: {
        defaultProps: { disableElevation: true },
        styleOverrides: {
          root: { borderRadius: 12, minHeight: 40, paddingInline: 16 },
          contained: { borderRadius: 999 },
          sizeLarge: { minHeight: 52, fontSize: '0.9375rem' }, sizeSmall: { minHeight: 36 }
        }
      },
      MuiIconButton: { styleOverrides: { root: { borderRadius: 12 } } },
      MuiCard: { defaultProps: { elevation: 0 }, styleOverrides: { root: { backgroundImage: 'none', backgroundColor: p.background.paper, borderRadius: 16, border: `1px solid ${p.divider}` } } },
      MuiPaper: { styleOverrides: { root: { backgroundImage: 'none' } } },
      MuiAccordion: { styleOverrides: { root: { borderRadius: 16 } } },
      MuiAlert: { styleOverrides: { root: { borderRadius: 16 } } },
      MuiMenu: { styleOverrides: { paper: { borderRadius: 12, border: `1px solid ${p.divider}` } } },
      MuiDialog: { styleOverrides: { paper: { borderRadius: 20, backgroundColor: p.background.paper, '&.MuiDialog-paperFullScreen': { borderRadius: 0 } } } },
      MuiTextField: { defaultProps: { size: 'small', variant: 'outlined' } },
      MuiOutlinedInput: { styleOverrides: { root: { borderRadius: 12, backgroundColor: p.surfaceHigh }, input: { fontFamily: 'inherit' } } },
      MuiSelect: { defaultProps: { size: 'small' } },
      MuiChip: { styleOverrides: { root: { borderRadius: 999, fontWeight: 500 } } },
      MuiTab: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, minHeight: 44 } } },
      MuiToggleButton: { styleOverrides: { root: { textTransform: 'none', fontWeight: 600, borderRadius: 12, paddingInline: 16 } } },
      MuiDrawer: { styleOverrides: { paper: { backgroundColor: p.background.paper, backgroundImage: 'none', borderRight: `1px solid ${p.divider}` } } },
      MuiTableCell: { styleOverrides: { root: { borderColor: p.divider } } }
    }
  });
}

export const MONO = mono;
