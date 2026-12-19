import { getExerciseById, getTracking } from './exerciseLibrary.js';

// Multi-week programs. Each day lists slots: [exerciseId, sets, startingNumber, stepPerWeek].
// The number is reps, or seconds for timed exercises. Sets grow by one in the second half.
export const PROGRAMS = [
  {
    id: 'beginner-bodyweight',
    name: '4 week beginner plan',
    blurb: 'No equipment. 3 workouts a week, a little more each week.',
    weeks: 4,
    days: [
      { name: 'Full body A', slots: [['ex-chest-001', 2, 6, 2], ['ex-legs-001', 2, 10, 2], ['ex-core-001', 2, 20, 5]] },
      { name: 'Full body B', slots: [['ex-legs-003', 2, 8, 2], ['ex-back-004', 2, 8, 2], ['ex-core-003', 2, 10, 2]] },
      { name: 'Full body C', slots: [['ex-chest-001', 2, 6, 2], ['ex-legs-001', 2, 10, 2], ['ex-core-004', 2, 8, 2]] }
    ]
  },
  {
    id: 'bands-4',
    name: '4 week resistance band plan',
    blurb: 'Bands only. Push, pull and legs across 3 workouts a week.',
    weeks: 4,
    days: [
      { name: 'Push and core', slots: [['ex-band-001', 3, 10, 1], ['ex-band-011', 3, 12, 2], ['ex-core-001', 2, 20, 5]] },
      { name: 'Pull and arms', slots: [['ex-band-004', 3, 10, 1], ['ex-band-006', 3, 10, 1], ['ex-band-009', 3, 10, 1]] },
      { name: 'Legs and core', slots: [['ex-band-011', 3, 12, 2], ['ex-legs-003', 3, 8, 2], ['ex-core-003', 3, 10, 2]] }
    ]
  },
  {
    id: 'dumbbell-ppl-6',
    name: '6 week dumbbell plan',
    blurb: 'Push, pull and legs with dumbbells. Add a rep or two each week.',
    weeks: 6,
    days: [
      { name: 'Push', slots: [['ex-chest-005', 3, 8, 1], ['ex-shoulders-001', 3, 8, 1], ['ex-shoulders-002', 3, 10, 1], ['ex-arms-004', 3, 8, 1]] },
      { name: 'Pull', slots: [['ex-back-003', 3, 8, 1], ['ex-legs-006', 3, 8, 1], ['ex-arms-001', 3, 10, 1], ['ex-arms-002', 3, 10, 1]] },
      { name: 'Legs', slots: [['ex-legs-001', 3, 10, 1], ['ex-legs-003', 3, 8, 1], ['ex-legs-005', 3, 12, 1], ['ex-legs-007', 3, 12, 1]] }
    ]
  }
];

export const getProgram = (id) => PROGRAMS.find(p => p.id === id) || null;
export const programRoutineId = (programId, week, day) => `prog-${programId}-w${week}d${day}`;

// Routine for one program workout (week and day count from 1)
export function programRoutine(program, week, day, defaultRest = 60) {
  const d = program.days[day - 1];
  const bump = week > program.weeks / 2 ? 1 : 0;
  return {
    id: programRoutineId(program.id, week, day),
    name: `Week ${week}, ${d.name}`,
    category: 'Custom',
    exercises: d.slots.map(([exerciseId, sets, start, step]) => {
      const n = start + step * (week - 1);
      const timed = getTracking(getExerciseById(exerciseId)) === 'time';
      return { exerciseId, sets: sets + bump, reps: timed ? null : n, duration: timed ? n : null, rest: defaultRest, notes: '' };
    })
  };
}

// Where the user stands. active = settings.activeProgram. Counts only sessions logged since the program started.
export function programProgress(active, sessions) {
  const program = active && getProgram(active.id);
  if (!program) return null;
  const done = new Set(
    sessions.filter(s => s.routineId && s.routineId.startsWith(`prog-${program.id}-`) && new Date(s.date) >= new Date(active.startedAt))
      .map(s => s.routineId)
  );
  const total = program.weeks * program.days.length;
  for (let w = 1; w <= program.weeks; w++) {
    for (let d = 1; d <= program.days.length; d++) {
      if (!done.has(programRoutineId(program.id, w, d))) return { program, week: w, day: d, doneCount: done.size, total, finished: false };
    }
  }
  return { program, week: program.weeks, day: program.days.length, doneCount: total, total, finished: true };
}
