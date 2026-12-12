// Pure stats helpers. Everything takes the data it needs, so components stay declarative.
import { getExerciseById, getTracking } from '../data/exerciseLibrary.js';

export function calculateStreak(sessions) {
  if (sessions.length === 0) return 0;
  const dates = new Set(sessions.map(s => new Date(s.date).toDateString()));

  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  for (let i = 0; i < 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    if (dates.has(d.toDateString())) streak++;
    else if (i > 0) break;
  }
  return streak;
}

export function calculateLongestStreak(sessions) {
  if (sessions.length === 0) return 0;
  const dates = [...new Set(sessions.map(s => {
    const d = new Date(s.date);
    d.setHours(0, 0, 0, 0);
    return d.getTime();
  }))].sort((a, b) => a - b);

  let longest = 1;
  let current = 1;
  for (let i = 1; i < dates.length; i++) {
    if (dates[i] - dates[i - 1] === 86400000) {
      current++;
      longest = Math.max(longest, current);
    } else {
      current = 1;
    }
  }
  return longest;
}

function startOfWeek(now = new Date()) {
  const d = new Date(now);
  d.setDate(now.getDate() - now.getDay());
  d.setHours(0, 0, 0, 0);
  return d;
}

export function getThisWeekSessions(sessions) {
  const start = startOfWeek();
  return sessions.filter(s => new Date(s.date) >= start).length;
}

export function getLastWeekSessions(sessions) {
  const end = startOfWeek();
  const start = new Date(end);
  start.setDate(end.getDate() - 7);
  return sessions.filter(s => { const d = new Date(s.date); return d >= start && d < end; }).length;
}

const prCount = (list) => list.reduce((sum, s) => sum + (s.prs ? s.prs.length : 0), 0);

export function getPRsThisMonth(sessions) {
  const now = new Date();
  const start = new Date(now.getFullYear(), now.getMonth(), 1);
  return prCount(sessions.filter(s => new Date(s.date) >= start));
}

export function getPRsLastMonth(sessions) {
  const now = new Date();
  const end = new Date(now.getFullYear(), now.getMonth(), 1);
  const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  return prCount(sessions.filter(s => { const d = new Date(s.date); return d >= start && d < end; }));
}

export function getRecentSessions(sessions, count = 5) {
  return [...sessions].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, count);
}

export function getMuscleGroupDistribution(sessions) {
  const counts = {};
  sessions.forEach(s => {
    s.exercises.forEach(ex => {
      const data = getExerciseById(ex.exerciseId);
      if (data) counts[data.muscleGroup] = (counts[data.muscleGroup] || 0) + 1;
    });
  });
  return counts;
}

const RANGE_MS = { '1W': 7, '1M': 30, '2M': 60, '3M': 90, '6M': 180, '1Y': 365 };

export function filterDataByRange(data, dateKey, range) {
  const ms = (RANGE_MS[range] || 30) * 86400000;
  const threshold = Date.now() - ms;
  return data.filter(item => new Date(item[dateKey]).getTime() >= threshold);
}

export function getLoggedExercises(sessions) {
  const ids = new Set();
  sessions.forEach(s => s.exercises.forEach(ex => {
    if (ex.sets.some(set => set.completed)) ids.add(ex.exerciseId);
  }));
  return [...ids].map(getExerciseById).filter(Boolean).sort((a, b) => a.name.localeCompare(b.name));
}

export function getPRHistory(sessions, exerciseId) {
  const history = [];
  sessions.forEach(s => {
    const ex = s.exercises.find(e => e.exerciseId === exerciseId);
    if (!ex) return;
    let bestWeight = 0, bestReps = 0, volume = 0, sets = 0, bestDuration = 0;
    ex.sets.forEach(set => {
      if (!set.completed) return;
      sets++;
      if (set.duration > bestDuration) bestDuration = set.duration;
      if (set.weight > bestWeight) bestWeight = set.weight;
      if (set.reps > bestReps) bestReps = set.reps;
      volume += set.weight * set.reps;
    });
    if (bestWeight > 0 || bestReps > 0 || volume > 0 || bestDuration > 0) {
      history.push({ date: s.date, weight: bestWeight, reps: bestReps, volume, sets, duration: bestDuration, isPR: !!(s.prs && s.prs.includes(exerciseId)) });
    }
  });
  return history.sort((a, b) => new Date(a.date) - new Date(b.date));
}

export function getPRData(sessions) {
  const map = new Map();
  sessions.forEach(s => {
    s.exercises.forEach(ex => {
      let bestW = 0, bestR = 0, bestD = 0;
      ex.sets.forEach(set => {
        if (!set.completed) return;
        if (set.weight > bestW) bestW = set.weight;
        if (set.reps > bestR) bestR = set.reps;
        if (set.duration > bestD) bestD = set.duration;
      });
      if (bestW > 0 || bestR > 0 || bestD > 0) {
        const prev = map.get(ex.exerciseId);
        if (!prev || bestW > prev.bestWeight || (bestW === prev.bestWeight && bestR > prev.bestReps) ||
            (bestW === prev.bestWeight && bestR === prev.bestReps && bestD > prev.bestDuration)) {
          map.set(ex.exerciseId, {
            exerciseId: ex.exerciseId,
            bestWeight: bestW,
            bestReps: bestR,
            bestDuration: bestD,
            date: s.date,
            isRecent: Date.now() - new Date(s.date) < 7 * 86400000
          });
        }
      }
    });
  });
  return [...map.values()].map(pr => {
    const data = getExerciseById(pr.exerciseId);
    return { ...pr, name: data ? data.name : 'Unknown', muscleGroup: data ? data.muscleGroup : 'Unknown', tracking: getTracking(data) };
  });
}

// Was this completed set a personal record compared with all saved sessions?
export function isPersonalRecord(sessions, exerciseId, set, tracking = 'weight') {
  if (tracking === 'time') {
    let bestDuration = 0;
    sessions.forEach(s => s.exercises.forEach(ex => {
      if (ex.exerciseId !== exerciseId) return;
      ex.sets.forEach(x => { if (x.completed && x.duration > bestDuration) bestDuration = x.duration; });
    }));
    return set.duration > bestDuration && set.duration > 0;
  }
  let bestWeight = 0, bestReps = 0, bestVolume = 0;
  sessions.forEach(s => s.exercises.forEach(ex => {
    if (ex.exerciseId !== exerciseId) return;
    ex.sets.forEach(x => {
      if (!x.completed) return;
      if (x.weight > bestWeight) bestWeight = x.weight;
      if (x.reps > bestReps) bestReps = x.reps;
      const vol = (x.reps || 0) * (x.weight || 0);
      if (vol > bestVolume) bestVolume = vol;
    });
  }));
  const volume = (set.reps || 0) * (set.weight || 0);
  return (set.weight > bestWeight && set.weight > 0) ||
         (set.reps > bestReps && set.reps > 0 && set.weight >= bestWeight) ||
         (volume > bestVolume && volume > 0);
}

// Sessions per ISO-ish week label, e.g. { W49: 3, W50: 2 }
export function sessionsPerWeek(sessions) {
  const weeks = {};
  sessions.forEach(s => {
    const d = new Date(s.date);
    const first = new Date(d.getFullYear(), 0, 1);
    const week = Math.ceil(((d - first) / 86400000 + first.getDay() + 1) / 7);
    const key = `W${week}`;
    weeks[key] = (weeks[key] || 0) + 1;
  });
  return weeks;
}

export function weekOfYear(now = new Date()) {
  const start = new Date(now.getFullYear(), 0, 1);
  return Math.ceil((((now - start) / 86400000) + start.getDay() + 1) / 7);
}

// Routine trained least recently, for the dashboard "Up next" card
export function pickNextRoutine(routines, sessions) {
  if (!routines.length) return null;
  const lastDone = {};
  sessions.forEach(s => {
    const t = new Date(s.date).getTime();
    if (s.routineId && (!lastDone[s.routineId] || t > lastDone[s.routineId])) lastDone[s.routineId] = t;
  });
  const next = [...routines].sort((a, b) => (lastDone[a.id] || 0) - (lastDone[b.id] || 0))[0];
  return { routine: next, lastDone: lastDone[next.id] || null };
}

export function newRoutineSlot(exercise, defaultRest) {
  return {
    exerciseId: exercise.id,
    sets: 3,
    reps: getTracking(exercise) === 'time' ? null : 10,
    duration: getTracking(exercise) === 'time' ? 30 : null,
    rest: defaultRest,
    notes: ''
  };
}
