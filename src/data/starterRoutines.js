import { getExerciseById, getTracking } from './exerciseLibrary.js';

// Ready-made routines shown on first run. Each slot: [exerciseId, sets, reps or seconds]
// Timed exercises (Plank etc.) use seconds.
export const STARTER_ROUTINES = [
  {
    id: 'starter-bodyweight',
    name: 'Full body, no equipment',
    blurb: 'Push-ups, squats, lunges, plank',
    minutes: 25,
    slots: [['ex-chest-001', 3, 10], ['ex-legs-001', 3, 15], ['ex-legs-003', 3, 10], ['ex-back-004', 3, 12], ['ex-core-001', 3, 30]]
  },
  {
    id: 'starter-bands',
    name: 'Full body, resistance bands',
    blurb: 'Band press, row, squat, curl',
    minutes: 25,
    slots: [['ex-band-001', 3, 12], ['ex-band-004', 3, 12], ['ex-band-011', 3, 15], ['ex-band-006', 3, 12], ['ex-band-009', 3, 12]]
  },
  {
    id: 'starter-push',
    name: 'Dumbbells: push',
    blurb: 'Chest, shoulders, triceps',
    minutes: 30,
    slots: [['ex-chest-005', 3, 10], ['ex-shoulders-001', 3, 10], ['ex-shoulders-002', 3, 12], ['ex-arms-004', 3, 10]]
  },
  {
    id: 'starter-pull',
    name: 'Dumbbells: pull',
    blurb: 'Back and biceps',
    minutes: 30,
    slots: [['ex-back-003', 3, 10], ['ex-legs-006', 3, 10], ['ex-arms-001', 3, 12], ['ex-arms-002', 3, 12]]
  },
  {
    id: 'starter-legs',
    name: 'Dumbbells: legs',
    blurb: 'Squats, lunges, glutes, calves',
    minutes: 30,
    slots: [['ex-legs-001', 4, 12], ['ex-legs-003', 3, 10], ['ex-legs-005', 3, 15], ['ex-legs-007', 3, 15]]
  },
  {
    id: 'starter-core',
    name: '15 minute core',
    blurb: 'Plank, crunches, leg raises',
    minutes: 15,
    slots: [['ex-core-001', 3, 30], ['ex-core-003', 3, 15], ['ex-core-004', 3, 12], ['ex-core-005', 3, 20]]
  }
];

// Rest-day stretching and mobility. One set per stretch, seconds per set.
export const MOBILITY_ROUTINES = [
  {
    id: 'mobility-morning',
    name: '10 minute morning mobility',
    blurb: 'Wake up the spine, hips and neck',
    minutes: 10,
    slots: [['ex-mobility-001', 1, 45], ['ex-mobility-002', 1, 45], ['ex-mobility-008', 1, 40], ['ex-mobility-010', 1, 45], ['ex-mobility-011', 1, 30], ['ex-mobility-012', 1, 30]]
  },
  {
    id: 'mobility-lower',
    name: 'Lower body stretch',
    blurb: 'Hamstrings, quads, hips, glutes',
    minutes: 10,
    slots: [['ex-mobility-003', 1, 45], ['ex-mobility-004', 1, 45], ['ex-mobility-005', 1, 45], ['ex-mobility-009', 1, 60]]
  },
  {
    id: 'mobility-upper',
    name: 'Upper body stretch',
    blurb: 'Chest, shoulders, upper back, neck',
    minutes: 8,
    slots: [['ex-mobility-006', 1, 40], ['ex-mobility-007', 1, 40], ['ex-mobility-008', 1, 40], ['ex-mobility-011', 1, 30], ['ex-mobility-002', 1, 45]]
  }
];

export const READY_MADE = [...STARTER_ROUTINES, ...MOBILITY_ROUTINES];

export function routineFromStarter(starter, defaultRest, generateId) {
  return {
    id: generateId(),
    name: starter.name,
    category: 'Custom',
    createdAt: new Date().toISOString(),
    exercises: starter.slots.map(([exerciseId, sets, n]) => {
      const timed = getTracking(getExerciseById(exerciseId)) === 'time';
      return { exerciseId, sets, reps: timed ? null : n, duration: timed ? n : null, rest: defaultRest, notes: '' };
    })
  };
}
