# Workout Tracker Plan

Track of features to add and things to improve. Tick boxes as work lands.

## Status

- [x] Bordeaux (dark) and Oat (light) themes with glass panels
- [x] Smooth theme switch (View Transitions, circular reveal)
- [x] Migrate frontend to React + Vite
- [ ] Commit and push the migration (`git add -A`, commit, push)

## Every kind of workout

- [x] Tracking types per exercise: reps and weight, reps only, reps and band level, time
- [x] 16 resistance band exercises and 4 barbell lifts; Barbell and Other equipment filters
- [x] Band level (Extra light to Extra heavy) in sessions, PRs, charts and history
- [x] Time-based PRs (longest hold) and a seconds chart
- [x] Custom exercises choose how they are logged
- [x] Weights and band level prefill from the last session
- [ ] Distance and pace tracking for running, cycling, swimming
- [ ] Yoga, mobility and stretching library
- [ ] More equipment: machines, cables, kettlebell, TRX, medicine ball
- [ ] Mixed-unit exercises (assisted pull-ups, negative reps)
- [ ] Sport and class sessions logged without sets (duration plus notes)
- [ ] Routine categories beyond Push/Pull/Legs (Bands, Yoga, Running)

## Profile (no login)

- [x] Decision: no accounts. One local profile per device, stored in localStorage and included in JSON backup
- [x] Profile page: name, goal, weekly target, height, birth year, target weight
- [x] Stats from local history: weekly target progress, BMI, progress toward target weight, streaks, PRs, time, volume, most trained muscle
- [x] Backup nudge on Dashboard and Profile after 14 days (or never)
- [ ] Auto-export to a user-chosen file (File System Access API) where supported
- [ ] Optional sync later: pair by QR, or bring-your-own backend
- [ ] Profile photo from the camera or gallery (stored locally)

## Material UI

- [x] Move the UI to MUI with the Bordeaux and Oat palettes
- [x] Material icons, drawer plus bottom navigation, dialogs as full-screen sheets on phones
- [x] Remove the old glass stylesheet
- [ ] Pass over Oat contrast (text on tomato) and focus rings
- [ ] Trim bundle size (MUI adds weight; lazy-load pages)

## Android (no store)

- [ ] Add Capacitor and the `android/` project
- [ ] GitHub Actions workflow: build a signed APK on tagged releases and attach it to GitHub Releases
- [ ] README install steps (sideloading)
- [ ] Notifications, haptics, keep-awake, background rest timer
- [ ] Optional self-hosted or bring-your-own-key sync

## Mobile

- [x] No horizontal scroll at 320, 360 and 390 px on every page
- [x] 44 px touch targets and 16 px inputs (no iOS zoom on focus)
- [x] Safe-area padding for the bottom nav and toasts (notch phones)
- [x] Live session rows fit a phone: set, reps, load, done
- [x] Modals sit above the bottom nav
- [ ] Test on a real phone (iOS Safari and Android Chrome)
- [ ] Show "Prev" values on mobile (hidden now to keep inputs wide)
- [ ] Swipe between tabs, pull-to-refresh, haptics on set complete
- [ ] Landscape and tablet layouts
- [ ] Fix "1 exercises" plural on the dashboard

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

## Simplicity redesign (SIMPLICITY.md)

- [x] Step 1: floating pill nav with Start button, Today screen, ready-made routines, empty workout
- [x] Step 2: live workout (steppers, big tick, slim rest bar, add exercise mid-workout)
- [x] Step 3: Routines list and editor, add-exercise sheet with Create exercise, Library and category removed
- [x] Step 4: Progress (one chart, records, More stats), Me (log weight, profile, settings)
- [x] Step 5: phone back button steps through pages, no PR toast on first-ever set, 6 taps for first workout
- [ ] Try the APK on a phone and note anything awkward
