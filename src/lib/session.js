import { getExerciseById, getTracking } from '../data/exerciseLibrary.js';
import {
  generateId, getActiveSession, getSessions, saveActiveSession
} from './storage.js';

// One exercise block for a live session, prefilled from the slot and the last time it was done
function buildExercise(slot, sessions) {
  const ex = getExerciseById(slot.exerciseId);

  // Most recent earlier performance of this exercise, shown in the "Prev" column
  let previousSets = null;
  for (let i = sessions.length - 1; i >= 0; i--) {
    const prev = sessions[i].exercises.find(e => e.exerciseId === slot.exerciseId);
    if (prev) { previousSets = prev.sets; break; }
  }

  return {
    exerciseId: slot.exerciseId,
    name: ex ? ex.name : 'Unknown',
    muscleGroup: ex ? ex.muscleGroup : '',
    timeBased: getTracking(ex) === 'time',
    tracking: getTracking(ex),
    targetSets: slot.sets,
    targetReps: slot.reps,
    targetDuration: slot.duration,
    rest: slot.rest,
    linkNext: !!slot.linkNext,
    previousSets,
    sets: Array.from({ length: slot.sets }, (_, i) => ({
      // Start from last time's numbers when there are any, else the routine's plan
      reps: (previousSets && previousSets[i] && previousSets[i].reps) || slot.reps || 0,
      weight: (previousSets && previousSets[i] && previousSets[i].weight) || (getTracking(ex) === 'band' ? 2 : 0),
      duration: (previousSets && previousSets[i] && previousSets[i].duration) || slot.duration || 0,
      completed: false
    }))
  };
}

// Sessions that happened before this one. A logged past workout ignores anything newer.
export function priorSessions(session) {
  const all = getSessions();
  return session && session.logged ? all.filter(x => new Date(x.date) < new Date(session.date)) : all;
}

// Add an exercise (3 default sets) to the running session
export function addExerciseToSession(exerciseId) {
  const ex = getExerciseById(exerciseId);
  const timed = getTracking(ex) === 'time';
  const slot = { exerciseId, sets: 3, reps: timed ? null : 10, duration: timed ? 30 : null, rest: null };
  return updateActiveSession(s => { s.exercises.push(buildExercise(slot, priorSessions(s))); });
}

// Build and persist a fresh active session from a routine
// opts.date (a Date) logs a workout that already happened
export function beginSession(routine, opts = {}) {
  const logged = !!opts.date;
  const date = logged ? opts.date.toISOString() : new Date().toISOString();
  const sessions = logged ? getSessions().filter(x => new Date(x.date) < opts.date) : getSessions();

  const session = {
    id: generateId(),
    routineId: routine.id,
    routineName: routine.name,
    category: routine.category,
    date,
    startedAt: Date.now(),
    duration: 0,
    exercises: (routine.exercises || []).map(slot => buildExercise(slot, sessions)),
    notes: '',
    prs: [],
    ...(logged ? { logged: true } : {})
  };

  saveActiveSession(session);
  return session;
}

// Apply a change to a copy of the active session and persist it
export function updateActiveSession(mutate) {
  const current = getActiveSession();
  if (!current) return null;
  const next = JSON.parse(JSON.stringify(current));
  mutate(next);
  saveActiveSession(next);
  return next;
}
