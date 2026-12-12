// Smart suggestions: overload hints, plateaus, deload nudge, next routine by recovery.
import { bandLabel, getExerciseById, getTracking } from '../data/exerciseLibrary.js';

const DAY = 86400000;

// What to try next time based on how the last session went. ex is a live session exercise.
// Returns { text, apply } where apply is a set patch for the open sets, or null for "stay put".
export function overloadHint(ex, unit) {
  const prev = (ex.previousSets || []).filter(s => !s.warmup);
  if (prev.length === 0) return null;
  const tracking = ex.tracking || (ex.timeBased ? 'time' : 'weight');
  const target = ex.targetReps || 10;
  const hard = prev.some(s => s.effort === 3);
  const topWeight = Math.max(...prev.map(s => s.weight || 0));
  const topReps = Math.max(...prev.map(s => s.reps || 0));
  const hitAll = prev.every(s => (s.reps || 0) >= target);

  if (tracking === 'time') {
    const best = Math.max(...prev.map(s => s.duration || 0));
    return hard ? { text: `Stay at ${best} s`, apply: null } : { text: `Try ${best + 5} s`, apply: { duration: best + 5 } };
  }
  if (tracking === 'reps') {
    return hard ? { text: `Stay at ${topReps} reps`, apply: null } : { text: `Try ${topReps + 1} reps`, apply: { reps: topReps + 1 } };
  }
  if (tracking === 'band') {
    if (hard) return { text: `Stay at ${bandLabel(topWeight)}`, apply: null };
    if (hitAll && topWeight < 5) return { text: `Try ${bandLabel(topWeight + 1)}`, apply: { weight: topWeight + 1 } };
    return { text: `Aim for ${topReps + 1} reps`, apply: { reps: topReps + 1 } };
  }
  if (topWeight <= 0) return { text: `Try ${topReps + 1} reps`, apply: { reps: topReps + 1 } };
  if (hard) return { text: `Stay at ${topWeight} ${unit}`, apply: null };
  if (hitAll) {
    const next = Math.round((topWeight + (unit === 'lbs' ? 5 : 2.5)) * 100) / 100;
    return { text: `Try ${next} ${unit}`, apply: { weight: next } };
  }
  return { text: `Aim for ${topReps + 1} reps at ${topWeight} ${unit}`, apply: { reps: topReps + 1 } };
}

// One number per session that goes up when the lifter gets stronger
function setScore(set, tracking) {
  if (tracking === 'time') return set.duration || 0;
  if (tracking === 'reps') return set.reps || 0;
  if (tracking === 'band') return (set.weight || 0) * 1000 + (set.reps || 0);
  return (set.weight || 0) * (1 + (set.reps || 0) / 30); // estimated one-rep max
}

// Sessions in a row (counting back from the latest) without beating the best, or 0 if progressing / too little data.
// Stalled when the best session was at least 3 sessions ago and there are 4+ sessions.
export function plateauSessions(sessions, exerciseId) {
  const tracking = getTracking(getExerciseById(exerciseId));
  const scores = [];
  sessions.forEach(s => s.exercises.forEach(e => {
    if (e.exerciseId !== exerciseId || !(e.sets || []).length) return;
    scores.push(Math.max(...e.sets.map(x => setScore(x, tracking))));
  }));
  if (scores.length < 4) return 0;
  const best = Math.max(...scores);
  const bestIdx = scores.indexOf(best);
  const since = scores.length - 1 - bestIdx;
  return since >= 3 ? since : 0;
}

export function stalledExercises(sessions, limit = 3) {
  const ids = new Set();
  sessions.forEach(s => s.exercises.forEach(e => ids.add(e.exerciseId)));
  return [...ids]
    .map(id => ({ exerciseId: id, since: plateauSessions(sessions, id), name: (getExerciseById(id) || {}).name }))
    .filter(x => x.since > 0 && x.name)
    .sort((a, b) => b.since - a.since)
    .slice(0, limit);
}

// Three weeks of steady training with no new record: suggest an easier week
export function deloadNudge(sessions, now = Date.now()) {
  const recent = sessions.filter(s => now - new Date(s.date).getTime() <= 21 * DAY);
  if (recent.length < 6) return null;
  const prs = recent.reduce((n, s) => n + ((s.prs && s.prs.length) || 0), 0);
  if (prs > 0) return null;
  return 'You have trained steadily for 3 weeks without a new record. An easier week (about 60 percent of your usual weights) often helps you come back stronger.';
}

// Pick the routine whose muscles are most rested. Falls back to least recently done.
export function suggestRoutine(routines, sessions, now = Date.now()) {
  if (!routines.length) return null;
  const lastDone = {};
  const lastMuscle = {};
  sessions.forEach(s => {
    const t = new Date(s.date).getTime();
    if (s.routineId && (!lastDone[s.routineId] || t > lastDone[s.routineId])) lastDone[s.routineId] = t;
    s.exercises.forEach(e => {
      const g = (getExerciseById(e.exerciseId) || {}).muscleGroup;
      if (g && (!lastMuscle[g] || t > lastMuscle[g])) lastMuscle[g] = t;
    });
  });

  const scored = routines.map(r => {
    const groups = [...new Set((r.exercises || []).map(e => (getExerciseById(e.exerciseId) || {}).muscleGroup).filter(Boolean))];
    const days = groups.map(g => (lastMuscle[g] ? Math.min(7, (now - lastMuscle[g]) / DAY) : 7));
    const rest = days.length ? days.reduce((a, b) => a + b, 0) / days.length : 7;
    return { routine: r, rest, minDays: days.length ? Math.min(...days) : 7 };
  });
  scored.sort((a, b) => (b.rest - a.rest) || ((lastDone[a.routine.id] || 0) - (lastDone[b.routine.id] || 0)));
  const top = scored[0];
  const d = Math.floor(top.minDays);
  const reason = sessions.length === 0 ? '' : d >= 7 ? 'Fully rested' : d >= 2 ? `Rested ${d} days` : '';
  return { routine: top.routine, lastDone: lastDone[top.routine.id] || null, reason };
}
