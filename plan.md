# Workout Tracker Plan

Track of features to add and things to improve. Tick boxes as work lands.

## Status

- [x] Bordeaux (dark) and Oat (light) themes with glass panels
- [x] Smooth theme switch (View Transitions, circular reveal)
- [x] Migrate frontend to React + Vite
- [ ] Commit and push the migration (`git add -A`, commit, push)

## Suggested first picks

- [ ] Session history list with edit and delete
- [ ] Hash routing (back button and refresh keep your place)
- [ ] Lazy-load the Progress page (main chunk is about 553 kB)

## Features to add

### Workout flow
- [ ] Supersets and circuits
- [ ] Warm-up sets
- [ ] RPE or RIR per set
- [ ] Per-set notes
- [ ] Plate calculator
- [ ] Suggested next weight (progressive overload)
- [ ] Per-exercise rest override
- [ ] Keep screen awake during a session (Wake Lock API)
- [ ] Vibration and notification when rest ends

### Planning
- [ ] Weekly schedule and calendar view
- [ ] Workout reminders
- [ ] Program templates (PPL, 5x5, and so on)
- [ ] Deload week tracking

### Library
- [ ] Exercise images or GIFs
- [ ] Favorites
- [ ] Edit and delete custom exercises
- [ ] Exercise history on the detail modal
- [ ] Estimated 1RM

### Progress
- [ ] Volume per body part per week
- [ ] Progress photos
- [ ] Charts for measurements beyond weight
- [ ] Goals with progress bars
- [ ] Calendar view of past sessions

### Data
- [ ] Optional cloud sync or backup (Supabase or Firebase)
- [ ] Auto-backup reminders
- [ ] CSV export
- [ ] Multiple profiles

### App
- [ ] Install prompt
- [ ] Settings for language and week start day
- [ ] Accent color presets
- [ ] Haptics and sound toggles

## Improvements

### Performance
- [ ] Code-split pages with `React.lazy`; tree-shake Chart.js
- [ ] Debounce active-session writes to localStorage
- [ ] Memoize heavy `stats` computations; debounce chart rebuilds
- [ ] Move storage to IndexedDB (localStorage cap is about 5 MB)

### UX
- [ ] Add URL routing (hash routing or React Router)
- [ ] Undo toasts for delete routine and discard workout
- [ ] Input validation: clamp values, block saving a session with zero completed sets
- [ ] Onboarding that works on mobile (the tooltip tour is hidden under 1024px and lingers across pages)
- [ ] Dashboard "Up next" follows the weekly schedule
- [ ] Touch-friendly drag reorder (pointer events instead of HTML5 drag and drop)

### Accessibility
- [ ] Focus trap and focus return in modals
- [ ] `aria-live` on toasts
- [ ] Visible keyboard focus rings
- [ ] Check Oat contrast for text on tomato

### Reliability
- [ ] Guard against two tabs overwriting each other's active session
- [ ] Service worker pre-caches built assets so first offline load works

### Tooling
- [ ] Vitest for `stats.js` and `storage.js`
- [ ] Playwright smoke test
- [ ] ESLint and Prettier
- [ ] Consider TypeScript for the data model (routine, session, set)
- [ ] GitHub Actions workflow to build and deploy `dist/` (if hosting on GitHub Pages)
