# CLAUDE.md

Workout tracker for any kind of training (weights, bodyweight, resistance bands, timed holds). Free, open source, no account, all data on the device. React 19 + Vite, plain JS (JSX, no TypeScript), shipped as a PWA and as an Android APK (Capacitor). No tests, no linter.

## Run

```
npm install
npm run dev       # dev server
npm run build     # production build to dist/
npm run preview   # serve dist/ (service worker only registers in production builds)
npm run android:sync   # copy the build into android/ (then ./gradlew assembleDebug)
```

## Architecture

- `index.html` (Vite root) holds `#root` and an inline script that sets `data-theme` from localStorage before first paint.
- `src/main.jsx` mounts `App`, imports fonts (`@fontsource-variable/geist`, `geist-mono`) and `src/styles/app.css`, registers `public/sw.js` in production.
- `src/App.jsx`: shell, page switch (state in `UIContext`: today, routines, workout, progress, me; no router), resume-active-session prompt.
- `src/context/UIContext.jsx`: page, workouts tab, theme, toasts, confirm dialog, rest timer. Theme switch uses the View Transitions API with a circular reveal (`flushSync` inside `startViewTransition`); `chartTheme` updates only after the transition finishes so charts re-read CSS vars late.
- `src/pages/`: Today, Routines, Workout, Progress, Me. `Profile.jsx` is not a page: it exports the profile editor and the Body and stats panels that `Me` opens, as `Me` does with `Settings`.
- `src/components/`: Shell (bottom nav, sidebar, theme toggle), Overlays (toasts, confirm, rest bar), Modal, ui (PageHeader, SectionTitle, Panel, Empty), Pickers (ExercisePicker, FilterChips), ExpandingSearch, CustomExercise, ExerciseDetail, Programs (program card and ready-made sheet), LogPast, QuickLog, PlateCalc, AiPlan, AiInsight, WeekRecap, Ring, Heatmap, Compare, ChartCanvas, Badges, ShareButton, NumField, Muscle, Icon, ErrorBoundary.
- `src/lib/`: `storage.js` (localStorage + subscribe/getSnapshot), `useData.js`, `stats.js`, `profileStats.js`, `suggestions.js` (next routine, overload hint, plateau, deload), `badges.js`, `session.js`, `startWorkout.js`, `quickEntry.js`, `ai.js`, `backup.js`, `importCsv.js`, `csv.js`, `files.js`, `pdfExport.js` (lazy jspdf/html2canvas), `shareCard.js`, `native.js` (haptics, keep awake, notifications, widget), `appUpdate.js`, `chartConfigs.js`/`chartTheme.js`, `format.js`, `feedback.js`.
- `src/data/`: `exerciseLibrary.js`, `exerciseTips.js`, `starterRoutines.js`, `programs.js`.
- `SIMPLICITY.md`: the UX spec (summarised below; its mention of Bordeaux and Oat palettes is out of date).

## Data

All state in one localStorage key `workout-tracker-data` (see `DEFAULT_DATA` in `src/lib/storage.js`): `routines`, `sessions`, `bodyProgress`, `customExercises`, `settings`, `profile`, `activeSession`, `onboardingComplete`. `sessions` is kept in date order (past workouts can be logged late), so the last one is the newest. There are no accounts: `profile` is the single local profile for the device (name, goal, weekly target, height, birth year, target weight, `lastBackupAt`). Profile stats live in `src/lib/profileStats.js`. Always go through `storage.js` helpers (every write emits to subscribers, so `useData()` re-renders). `getAllData()` merges defaults, so new keys with defaults are backward-safe.

## PWA

`public/manifest.json` and `public/sw.js` (network first, cache fallback; bump `CACHE_NAME` when changing strategy). `base: './'` in `vite.config.js`.

## Product and screens

Use context: someone mid-workout, one hand free, between sets. Also people who do not use the phone in the gym and log afterwards.

UX principles to keep in any redesign: first useful action in one tap; one main action per screen; prefill from last time so typing is rare; advanced things stay out of the way; plain words, sentence case, no jargon or exclamation marks; thumb-first (48 px targets); never block a workout with a full-screen overlay; destructive actions are confirmed.

Navigation: four tabs (Today, Routines, Progress, Me) plus a central Start/Resume button. The Workout screen hides the bottom nav.

- **Today**: date and streak chip, theme toggle. Alerts when due (backup, deload). Week recap card. Hero card for the next routine, program day or resumable workout with a big Start button, plus "Repeat last" and "Empty workout". "Log a past workout". This week: progress rings (workouts, weight goal), seven day dots, one sentence of insight. Rest-day stretching card. Ready-made routines for new users.
- **Routines**: header actions AI, Ready-made, New. Program card. Routine cards (name, exercise count, estimated minutes, Start). Editor sheet: name, exercises with sets and reps or seconds, superset link, reorder, rest and notes under "More".
- **Workout** (live, or logging a past day): sticky header with back, name, running timer (or the past date), Finish. One card per exercise: last-time hint, suggestion chip, buttons for form guide, plate calculator, quick log and remove; set rows with number or warm-up mark, weight or band, reps or seconds with minus/plus steppers, and a round tick. Add set, Add exercise. PR shows a trophy, toast and confetti. Slim rest bar at the bottom (countdown, +15s, Skip, Easy/Good/Hard). Summary sheet: stats, share image, notes, Save or Discard.
- **Progress**: week-on-week comparison, AI weekly review, "Needs a push" list, 12-week heatmap, weight trend, strength chart with exercise picker, records, and a "More stats" accordion (consistency charts, muscle radar, body measurements, recent workouts).
- **Me**: Log weight button, backup alert, profile card with edit, three totals (weight, workouts, total lifted), badge grid, settings list. Rows open sheets: Body and stats (weekly target, BMI, totals) and Settings (theme, units, rest timer, reminders, automatic backup, AI key and model, export/import JSON, CSV, PDF, Strong or Hevy import, app updates).
- **Sheets and overlays**: Add exercise (expanding search, muscle chips, multi-select list, "Add N exercises" footer, create exercise), exercise detail (form tips, demo link), ready-made routines, programs, log past workout, AI plan builder (form, preview, save), confirm dialog, toasts, resume-workout prompt, splash screen.

## AI (optional)

The user's own Anthropic key (`settings.aiKey`, stripped from backups), called straight from the device in `src/lib/ai.js`. Weekly review (sends a training summary) and plan builder (sends goal, equipment, days, minutes, notes and the exercise catalog). Everything else works offline.

## UI: current design (Material UI)

- UI is MUI (`@mui/material`, Emotion). Icons are `@mui/icons-material`, mapped by name in `src/components/Icon.jsx`; add new icons there.
- Design: "Swiss Grid, soft border" (from `stitch_workout_tracker_ui_redesign.zip`): flat surfaces, 1px hairlines, one cobalt accent, no shadows or gradients.
- Theme: `src/theme/theme.js` `makeTheme('bordeaux'|'oat')`. The keys are historical; users see Dark and Light. Custom palette keys: `primaryContainer`, `surfaceHigh`, `accentText`.

| Token | Dark (default, key `bordeaux`) | Light (key `oat`) |
|---|---|---|
| Page | `#0F1115` | `#F4F5F7` |
| Card and bars | `#161920` | `#FFFFFF` |
| Raised surface | `#1D212B` | `#ECEEF2` |
| Primary | `#60A5FA` on `#081E4A` | `#1D4ED8` on `#FFFFFF` |
| Primary container (active tab, done set, chosen chip) | `#1E3A8A` | `#DBEAFE` |
| Text, secondary text | `#F1F3F7`, `#A3AAB8` | `#111318`, `#474D59` |
| Hairline | `#2C3240` | `#D4D8E0` |

- Shape: cards 16px, controls 12px, contained buttons and chips pill. `shape.borderRadius` is 4, so `sx` `borderRadius: 3` is 12px.
- Type: Instrument Sans for text, Red Hat Mono for numbers, bundled via fontsource (works offline).
- Bottom nav: docked full-width bar, five columns (Today, Routines, Start, Progress, Me), a highlight that glides to the tapped tab (420 ms).
- Search: `ExpandingSearch`, a round button that widens into a field.
- Layout: permanent sidebar `Drawer` at `md` and up, bottom nav below. `PageHeader` is a sticky bar on phones. `Modal` is a dialog on desktop and a full-screen sheet on phones.
- `src/styles/tokens.css` mirrors the colors as CSS vars (`--chart-*`, `--accent`, `--bg-*`, `--m-*` muscle-group dots) for Chart.js and non-MUI code. Keep it in sync with `theme.js`; do not hardcode hex in charts. The splash colors are in `index.html`, and theme-color also appears in `UIContext.jsx` and `public/manifest.json`.
- Theme switch: `UIContext.setTheme` sets `data-theme` on `<html>` inside `document.startViewTransition` (circular reveal from the click point) with `flushSync`; charts rebuild when `chartTheme` changes after the transition.
- Rules: no gradients, shadows on cards, glows, emoji or `transition: all`; respect reduced motion. Muscle-group color appears only as a small dot. Use `sx` and theme tokens; avoid new global CSS. Number inputs: `NumField`.
