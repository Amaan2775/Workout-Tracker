// Pure stats helpers. Everything takes the data it needs, so components stay declarative.
import { getExerciseById, getTracking } from '../data/exerciseLibrary.js';
import { totalVolume } from './profileStats.js';

// A streak counts workout days. One rest day between workouts does not break it
// (workouts up to 2 days apart stay in the same streak).
const DAY = 86400000;
const GRACE_DAYS = 2;

function workoutDays(sessions) {
  return [...new Set(sessions.map(s => { const d = new Date(s.date); d.setHours(0, 0, 0, 0); return d.getTime(); }))].sort((a, b) => a - b);
}

export function calculateStreak(sessions) {
  const days = workoutDays(sessions);
  if (days.length === 0) return 0;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  if (Math.round((today.getTime() - days[days.length - 1]) / DAY) > GRACE_DAYS) return 0;
  let streak = 1;
  for (let i = days.length - 1; i > 0; i--) {
    if (Math.round((days[i] - days[i - 1]) / DAY) <= GRACE_DAYS) streak++;
    else break;
  }
  return streak;
}

export function calculateLongestStreak(sessions) {
  const days = workoutDays(sessions);
  if (days.length === 0) return 0;
  let longest = 1;
  let current = 1;
  for (let i = 1; i < days.length; i++) {
    current = Math.round((days[i] - days[i - 1]) / DAY) <= GRACE_DAYS ? current + 1 : 1;
    longest = Math.max(longest, current);
  }
  return longest;
}

// True when the last workout was 2 days ago: the rest day is spent, train today to keep the streak
export function restDayUsed(sessions) {
  const days = workoutDays(sessions);
  if (days.length === 0) return false;
  const today = new Date(); today.setHours(0, 0, 0, 0);
  return Math.round((today.getTime() - days[days.length - 1]) / DAY) === GRACE_DAYS;
}

function startOfWeek(now = new Date()) {
  const d = new Date(now);
  d.setDate(now.getDate() - ((now.getDay() + 6) % 7)); // weeks start on Monday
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
      if (data && !data.mobility) counts[data.muscleGroup] = (counts[data.muscleGroup] || 0) + 1;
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

// Totals for one week. weeksAgo 0 = this week, 1 = last week.
export function weekSummary(sessions, weeksAgo = 0) {
  const start = startOfWeek();
  start.setDate(start.getDate() - 7 * weeksAgo);
  const end = new Date(start);
  end.setDate(start.getDate() + 7);
  const list = sessions.filter(s => { const d = new Date(s.date); return d >= start && d < end; });
  const sets = list.reduce((n, s) => n + s.exercises.reduce((m, e) => m + (e.sets || []).length, 0), 0);
  return {
    count: list.length,
    minutes: Math.round(list.reduce((n, s) => n + (s.duration || 0), 0) / 60),
    sets,
    volume: Math.round(totalVolume(list)),
    prs: list.reduce((n, s) => n + ((s.prs && s.prs.length) || 0), 0),
    effort: averageEffort(list)
  };
}

// Seven day strip for this week: which days had a workout
export function weekDays(sessions) {
  const start = startOfWeek();
  const todayKey = new Date().toDateString();
  const trained = new Set(sessions.map(s => new Date(s.date).toDateString()));
  return ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((label, i) => {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    return { label, done: trained.has(d.toDateString()), today: d.toDateString() === todayKey, future: d > new Date() && d.toDateString() !== todayKey };
  });
}

// Weight change over the last `days` days (needs two entries), or null
export function weightTrend(entries, days = 30) {
  if (!entries || entries.length === 0) return null;
  const last = entries[entries.length - 1];
  const cutoff = Date.now() - days * 86400000;
  const base = entries.find(e => new Date(e.date).getTime() >= cutoff) || entries[0];
  if (base === last) return { current: last.weight, change: 0 };
  return { current: last.weight, change: Math.round((last.weight - base.weight) * 10) / 10 };
}

// Date key of the Monday that starts the week `weeksAgo` weeks back
export function weekKey(weeksAgo = 0) {
  const d = startOfWeek();
  d.setDate(d.getDate() - 7 * weeksAgo);
  return d.toISOString().slice(0, 10);
}

// Which week's recap to offer today: Sunday shows this week, Monday shows the week that just ended.
export function recapWeeksAgo(now = new Date()) {
  const day = now.getDay();
  if (day === 0) return 0;
  if (day === 1) return 1;
  return null;
}

// Number of distinct weeks that have at least one workout
export function activeWeeks(sessions) {
  const keys = new Set(sessions.map(s => {
    const d = startOfWeek(new Date(s.date));
    return d.getTime();
  }));
  return keys.size;
}

// Average "how was it" rating (1 easy, 2 good, 3 hard) over sets that have one, or 0
export function averageEffort(sessions) {
  let sum = 0, n = 0;
  sessions.forEach(s => s.exercises.forEach(e => (e.sets || []).forEach(x => { if (x.effort) { sum += x.effort; n++; } })));
  return n ? Math.round((sum / n) * 10) / 10 : 0;
}
