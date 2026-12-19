    # Simplicity spec

Goal: a workout tracker anyone can use without thinking. Most trackers feel complicated because they show everything at once and ask for setup before they give value. This app does the opposite: start fast, log fast, hide the rest until it is needed.

The user is standing in a gym or on a living-room floor, one hand free, sweaty, between sets. Every decision below is judged against that moment.

## Principles

1. **Value in one tap.** The first screen always leads to the next useful action. Never a setup wall.
2. **One main action per screen.** One clearly dominant button. Everything else is quieter.
3. **Defaults over questions.** Pre-fill every field with the smartest guess (last session's numbers). Typing is the exception.
4. **Hide advanced things.** Supersets, RPE, notes, rest overrides, charts and body measurements exist, but sit behind a "More" control. Beginners never see them.
5. **Plain words.** "Start workout", "Add exercise", "Done". No jargon like "volume", "RPE" or "tracking type" on the main path.
6. **Thumb first.** Primary actions sit in the bottom half of the screen. Touch targets are at least 48 dp with 8 dp gaps (Android guidance).
7. **Never block.** No full-screen takeovers while someone is working out. Rest is a small bar, not a modal.
8. **Forgiving.** Every destructive action can be undone. A set can be edited after it is logged. Nothing is lost by closing the app.
9. **Calm look.** Few colors, one accent per screen, generous space. Bordeaux and Oat palettes stay.

## Tap budget (current versus target)

| Task                                      | Today                                                                                   | Target                                                                                       |
| ----------------------------------------- | --------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| Start a workout from the home screen      | 3 taps (Start workout, then Start on a routine card, then switch to the Log tab)        | **1 tap**                                                                                    |
| Log a set at the same weight as last time | edit reps, edit weight, tick (3 actions)                                                | **1 tap** (tick; values prefilled)                                                           |
| Log a set with a different weight         | 3 actions                                                                               | **2 taps** (steppers or number pad, then tick)                                               |
| Finish and save a workout                 | Finish, summary dialog, Save (3 taps)                                                   | **1 tap** to finish, summary appears with Save as the default                                |
| Create the first routine                  | name, category, add exercises one by one, set sets/reps/rest per exercise (10+ actions) | **0**: pick a ready-made routine, or just start an empty workout and add exercises as you go |
| Add an exercise mid-workout               | not possible                                                                            | **2 taps** (Add exercise, tap one)                                                           |
| See last week's progress                  | open Progress, scroll through 5 sections                                                | **0**: shown on the home screen                                                              |

Rule of thumb: if a task takes more than the target number of taps, it needs a better default, not more help text.

## Structure

Four tabs on a phone (bottom navigation), same four in the side drawer on desktop:

1. **Today**: the home screen.
2. **Routines**: your routines, and the exercise library inside "Add exercise".
3. **Progress**: a single simple screen with details underneath.
4. **Me**: profile, settings and backup together.

Library is no longer a top-level tab. People do not browse exercises for fun; they search while adding one. It lives inside the "Add exercise" sheet. Settings merge into Me, so the old Profile and Settings tabs become one.

## Screens

### Today

- A single large card: **next routine** (name, number of exercises, estimated time) with one big **Start workout** button. The next routine is the one trained least recently.
- Below it, a quiet link: **Start empty workout**.
- Then a small row: this week's progress ("2 of 3 workouts"), current streak.
- First-time users with no routines see two big choices instead: **Pick a ready-made routine** and **Start empty workout**. Nothing else.
- Backup reminder appears here only when due, as one line.
- Hidden: heatmap, muscle radar, recent activity list. They move to Progress.

### Workout (the live screen)

This is the screen that matters most.

- Header: routine name, a running timer, **Finish** (secondary style, top right).
- One card per exercise. Each shows its sets as rows: set number, reps, weight (or band, or seconds), and a large round tick button on the right.
- Numbers are prefilled from last time. Tapping a number opens a number pad or +/- steppers (one step: 1 rep, 2.5 weight). Tapping the tick completes the set.
- After a set is ticked, a slim **rest bar** appears at the bottom with a countdown, +15 s and Skip. It never covers the sets.
- "Add set" and "Add exercise" are plain text buttons at the end of the list.
- PR is a small trophy next to the set, plus a short toast. No full-screen celebration.
- Hidden behind "More" per exercise: notes, rest time, remove exercise, reorder.
- The previous session's numbers are shown as a faint hint under each field, not as a separate column.

### Routines

- A list of routine cards: name, "5 exercises", one **Start** button. Tap the card body to edit.
- A floating **+** button creates a routine.
- Routine editor: name and a list of exercises. Each exercise defaults to 3 sets of 10 (or 30 s for timed ones). Changing sets, reps or rest is one tap on the row to expand it. Category is removed; it was not used for anything important.
- Adding an exercise opens one search sheet with muscle-group chips and a search box. The library detail (instructions) is one tap away from there.

### Progress

- Top: **one chart** with a plain-language selector ("Which exercise?"). The default is your most recent exercise. A range toggle and one metric (best weight, or reps for bodyweight) are the only controls.
- Under it: personal records as a list, newest first.
- Behind **More stats**: consistency heatmap, muscle focus, body weight log, streak details.

### Me

- Profile card (name, goal, weekly target) with Edit.
- Body weight with a quick **Log weight** button. Other measurements are hidden under "More".
- Settings: units, rest timer on/off and default time, theme.
- Backup and restore, export PDF, clear data.

## What is removed or hidden

| Item                                                                | Decision                                                            |
| ------------------------------------------------------------------- | ------------------------------------------------------------------- |
| Category on routines                                                | Remove                                                              |
| Per-exercise "Time vs reps" switch on the main path                 | Automatic from the exercise; changeable under More                  |
| Sets, reps, rest fields on every added exercise                     | Default values; edit under row expand                               |
| Library as a tab                                                    | Fold into "Add exercise"                                            |
| Dashboard heatmap and radar                                         | Move to Progress under More stats                                   |
| Body measurements (chest, waist, hips, arms, thighs, body fat, BMI) | Hide under More; weight stays front and center                      |
| Onboarding tooltip tour                                             | Replace by the "pick a ready-made routine" first-run screen         |
| Full-screen rest timer                                              | Replace by a bottom rest bar                                        |
| Summary dialog before saving                                        | Keep but make Save the one big button; discard becomes a quiet link |

## Copy rules

- Sentence case. Verbs for buttons ("Start workout", "Add exercise", "Done").
- No exclamation marks and no emoji.
- One idea per sentence; no explanations where a label will do.
- Empty states say what to do next, in one line, with one button.

## Visual rules

- Keep the Bordeaux (dark) and Oat (light) palettes.
- One accent-filled button per screen at most.
- Text 16 sp for body, 14 sp minimum anywhere. Numbers in the mono face.
- Touch targets 48 dp, 8 dp gaps, bottom bar clear of the system gesture area.
- Motion is short (150-250 ms) and only confirms an action: a tick fills, a row slides in. Respect reduced motion.
- Contrast 4.5:1 for text. No color-only meaning.

## Ready-made routines

First-run choices, each a complete routine the user can start immediately or edit:

- **Full body, no equipment** (bodyweight)
- **Full body, resistance bands**
- **Dumbbells, push / pull / legs** (three routines)
- **15 minute core**

## How we will know it is simple

Check these on a real phone, with someone who has not seen the app:

1. From a fresh install, they are logging their first set within 30 seconds, with no help.
2. A repeat user starts a workout in one tap and finishes a three-exercise session with no more than 12 taps.
3. Nobody asks what a button does.
4. No screen needs scrolling to find its main button.

## Build order

1. Foundations: bottom bar with four tabs, new Today screen, ready-made routines, "Start empty workout".
2. Workout screen: prefilled sets, steppers, bottom rest bar, add exercise mid-workout.
3. Routines and the add-exercise sheet; drop category.
4. Progress simplification and Me (merge Profile and Settings).
5. Polish pass with the skill's checklist: touch targets, contrast, motion, safe areas; test the APK on a phone.
