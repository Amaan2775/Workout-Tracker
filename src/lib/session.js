import { getExerciseById, getTracking } from '../data/exerciseLibrary.js';
import {
  generateId, getActiveSession, getSessions, saveActiveSession
} from './storage.js';

// Build and persist a fresh active session from a routine
export function beginSession(routine) {
  const sessions = getSessions();

  const session = {
    id: generateId(),
    routineId: routine.id,
    routineName: routine.name,
    category: routine.category,
    date: new Date().toISOString(),
    startedAt: Date.now(),
    duration: 0,
    exercises: (routine.exercises || []).map(slot => {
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
        previousSets,
        sets: Array.from({ length: slot.sets }, (_, i) => ({
          reps: slot.reps || 0,
          // Start from last time's load (or Light for bands)
          weight: (previousSets && previousSets[i] && previousSets[i].weight) || (getTracking(ex) === 'band' ? 2 : 0),
          duration: slot.duration || 0,
          completed: false
        }))
      };
    }),
    notes: '',
    prs: []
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
