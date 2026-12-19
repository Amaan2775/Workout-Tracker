import { clearActiveSession, generateId, getActiveSession, getRoutines, getSessions, getSettings, saveRoutine } from './storage.js';
import { beginSession } from './session.js';
import { routineFromStarter } from '../data/starterRoutines.js';

const EMPTY = { id: null, name: 'Workout', category: 'Custom', exercises: [] };

// ui = { setPage, showConfirm }. Starts a workout from a routine, or an empty one if routine is null.
// opts.date logs a past workout instead of starting one now
export function startWorkout(ui, routine = null, opts = {}) {
  const go = () => { beginSession(routine || EMPTY, opts); ui.setPage('workout'); };
  if (getActiveSession()) {
    ui.showConfirm('Workout in progress', 'Discard it and start a new one?', () => { clearActiveSession(); go(); }, 'Discard and start', true);
  } else go();
}

export function startFromStarter(ui, starter) {
  const existing = getRoutines().find(r => r.name === starter.name);
  const routine = existing || routineFromStarter(starter, getSettings().defaultRest, generateId);
  if (!existing) saveRoutine(routine);
  startWorkout(ui, routine);
}

// Start a workout with the same exercises, sets and numbers as the last saved one
export function repeatLastWorkout(ui) {
  const sessions = getSessions();
  const last = sessions[sessions.length - 1];
  if (!last) return;
  const routine = {
    id: last.routineId || null, name: last.routineName || 'Workout', category: last.category || 'Custom',
    exercises: last.exercises.filter(e => (e.sets || []).length).map(e => {
      const lastSet = e.sets[e.sets.length - 1];
      return { exerciseId: e.exerciseId, sets: e.sets.length, reps: lastSet.reps || null, duration: lastSet.duration || null, rest: null };
    })
  };
  startWorkout(ui, routine);
}
