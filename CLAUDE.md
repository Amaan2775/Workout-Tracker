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
- `src/App.jsx`: shell, page switch (state in `UIContext`: today, routines, workout, progress, me; no router), resume-active-session prompt.
- `src/context/UIContext.jsx`: page, workouts tab, theme, toasts, confirm dialog, rest timer. Theme switch uses the View Transitions API with a circular reveal (`flushSync` inside `startViewTransition`); `chartTheme` updates only after the transition finishes so charts re-read CSS vars late.
- `src/pages/`: Today, Routines, Workout (live session, hides bottom nav), Progress (one chart, records, "More stats" accordion), Me (log weight + Profile + Settings). `src/components/`: Shell (floating pill bottom nav with raised Start button; sidebar on desktop), Overlays (toasts, confirm, slim rest bar), Modal, Pickers (ExercisePicker with Create exercise), CustomExercise, Heatmap, ChartCanvas, Icon (explicit map; add new icons there), Muscle.
- `src/lib/`: `storage.js` (localStorage + subscribe/getSnapshot), `useData.js` (`useSyncExternalStore`), `stats.js` (pure helpers taking sessions), `chartConfigs.js`/`chartTheme.js` (Chart.js), `session.js`, `startWorkout.js` (start/resume a workout), `format.js`, `feedback.js`, `pdfExport.js` (dynamic import of jspdf/html2canvas).
- `src/data/exerciseLibrary.js`: exercise data and muscle-group helpers. `src/data/starterRoutines.js`: ready-made routines. `SIMPLICITY.md`: the simplicity spec the UI follows.

## Data

All state in one localStorage key `workout-tracker-data` (see `DEFAULT_DATA` in `src/lib/storage.js`): `routines`, `sessions`, `bodyProgress`, `customExercises`, `settings`, `profile`, `activeSession`, `onboardingComplete`. There are no accounts: `profile` is the single local profile for the device (name, goal, weekly target, height, birth year, target weight, `lastBackupAt`). Profile stats live in `src/lib/profileStats.js`. Always go through `storage.js` helpers (every write emits to subscribers, so `useData()` re-renders). `getAllData()` merges defaults, so new keys with defaults are backward-safe.

## PWA

`public/manifest.json` and `public/sw.js` (network first, cache fallback; bump `CACHE_NAME` when changing strategy). `base: './'` in `vite.config.js`.

## UI: Material UI with two palettes

- UI is MUI (`@mui/material`, Emotion). Icons are `@mui/icons-material` (rounded/outlined), mapped by name in `src/components/Icon.jsx`; add new icons there.
- Theme: `src/theme/theme.js` `makeTheme('bordeaux'|'oat')`. `Themed` in `src/App.jsx` picks it from `UIContext`. Custom palette keys: `surfaceHigh`, `accentText`.
- Palettes keep the 60/30/10 split. Bordeaux (dark, default): main `#4A1824`, second stone grey `#A9A6A1`, accent lime `#D4FF1A`. Oat (light): main `#EEE5DA`, second forest `#1D4A35`, accent tomato `#F2462E`. Primary buttons, active nav and toggles use the accent fill (`primary`).
- `src/styles/tokens.css` holds the same colors as CSS vars (`--chart-*`, `--accent`, `--bg-*`, `--m-*` muscle-group dots) for Chart.js and non-MUI code, plus the View Transitions theme reveal. Keep it in sync with `theme.js` when changing colors. Chart colors are read from these vars at render time (`src/lib/chartTheme.js`); do not hardcode hex in charts.
- Theme switch: `UIContext.setTheme` sets `data-theme` on `<html>` inside `document.startViewTransition` (circular reveal from the click point) with `flushSync`; charts rebuild when `chartTheme` changes after the transition.
- Layout: permanent `Drawer` at `md` and up, `BottomNavigation` below. `PageHeader` (`src/components/ui.jsx`) is a sticky bar on phones. `Modal` is a dialog on desktop and a full-screen sheet on phones.
- Rules: no gradients, glows, emoji or `transition: all`. Muscle-group color appears only as a small dot (`MuscleBadge`). Use `sx` and theme tokens; avoid new global CSS. Number inputs: `NumField`. Font: Geist + Geist Mono, bundled via fontsource.
