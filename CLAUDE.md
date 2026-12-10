# CLAUDE.md

Personal home workout tracker. React 19 + Vite PWA, plain JS (JSX, no TypeScript). No tests, no linter.

## Run

```
npm install
npm run dev       # dev server
npm run build     # production build to dist/
npm run preview   # serve dist/ (service worker only registers in production builds)
```

## Architecture

- `index.html` (Vite root) holds `#root` and an inline script that sets `data-theme` from localStorage before first paint.
- `src/main.jsx` mounts `App`, imports fonts (`@fontsource-variable/geist`, `geist-mono`) and `src/styles/app.css`, registers `public/sw.js` in production.
- `src/App.jsx`: shell, page switch (state in `UIContext`, no router), resume-active-session prompt.
- `src/context/UIContext.jsx`: page, workouts tab, theme, toasts, confirm dialog, rest timer. Theme switch uses the View Transitions API with a circular reveal (`flushSync` inside `startViewTransition`); `chartTheme` updates only after the transition finishes so charts re-read CSS vars late.
- `src/pages/`: Dashboard, Workouts, Library, Progress, Settings. `src/components/`: Shell, Overlays, Modal, Pickers, ChartCanvas, Icon (explicit lucide map; add new icons there), Muscle.
- `src/lib/`: `storage.js` (localStorage + subscribe/getSnapshot), `useData.js` (`useSyncExternalStore`), `stats.js` (pure helpers taking sessions), `chartConfigs.js`/`chartTheme.js` (Chart.js), `session.js`, `format.js`, `feedback.js`, `pdfExport.js` (dynamic import of jspdf/html2canvas).
- `src/data/exerciseLibrary.js`: exercise data and muscle-group helpers.

## Data

All state in one localStorage key `workout-tracker-data` (see `DEFAULT_DATA` in `src/lib/storage.js`): `routines`, `sessions`, `bodyProgress`, `customExercises`, `settings`, `activeSession`, `onboardingComplete`. Always go through `storage.js` helpers (every write emits to subscribers, so `useData()` re-renders). `getAllData()` merges defaults, so new keys with defaults are backward-safe.

## PWA

`public/manifest.json` and `public/sw.js` (network first, cache fallback; bump `CACHE_NAME` when changing strategy). `base: './'` in `vite.config.js`.

## Style and themes

`src/styles/app.css`: tokens at top, one file. Two themes via `data-theme` on `<html>`: `bordeaux` (dark, default) and `oat` (light). Both follow a 60/30/10 split: main = page bg (bordeaux `#4A1824` / oat `#EEE5DA`), second = tint of the glass panels and sidebar (stone grey / forest green), accent = fills (lime `#D4FF1A` / tomato `#F2462E`: primary buttons, active nav, toggles). All panels are glass (`--glass-*` vars; `body::before` paints static `--orb-*` glows behind them, which the blur needs to show). Panels keep the page text colors, so each theme only needs readable text on its page bg. Chart colors come from `--chart-*` vars. Theme list lives in `THEMES` in `src/context/UIContext.jsx`; retired names (`dark`, `graphite`, `ink`, `midnight`, `light`, `cornflower`) map to the nearest remaining theme. Add a theme in `THEMES`, the CSS and the Settings picker. Theme logic is in `UIContext` (`setTheme`, `toggleTheme`); saved under localStorage `workout-tracker-theme`. Charts rebuild when `chartTheme` changes.

Rules to keep the look consistent:
- One neutral ramp (`--bg-*`, `--text-*`, `--border-color`) and one accent (`--accent`, `--accent-text` for text on surfaces, `--on-accent` for text on accent). Add new colors to every theme block.
- No gradients, glows, emoji or `transition: all`. Icons are Lucide only (16px, stroke 1.5). Muscle-group color appears only as a small `.dot` (`muscleBadge()` / `muscleIcon()` in `src/data/exerciseLibrary.js`).
- Icons render as `<svg>` (lucide-react): style them with `svg` selectors and use the `Icon` component.
- Chart colors are read from CSS vars at render time (`src/lib/chartTheme.js`); do not hardcode hex.
- Font: Geist + Geist Mono, bundled via fontsource.
