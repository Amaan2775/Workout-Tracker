import { clearActiveSession, generateId, getActiveSession, getSettings, saveRoutine } from './storage.js';
import { beginSession } from './session.js';
import { routineFromStarter } from '../data/starterRoutines.js';

const EMPTY = { id: null, name: 'Workout', category: 'Custom', exercises: [] };

// ui = { setPage, showConfirm }. Starts a workout from a routine, or an empty one if routine is null.
export function startWorkout(ui, routine = null) {
  const go = () => { beginSession(routine || EMPTY); ui.setPage('workout'); };
  if (getActiveSession()) {
    ui.showConfirm('Workout in progress', 'Discard it and start a new one?', () => { clearActiveSession(); go(); }, 'Discard and start', true);
  } else go();
}

export function startFromStarter(ui, starter) {
  const routine = routineFromStarter(starter, getSettings().defaultRest, generateId);
  saveRoutine(routine);
  startWorkout(ui, routine);
}
