// Import workouts exported by Strong or Hevy (CSV). Returns { sessions, customExercises, summary }.
import { parseCsv } from './csv.js';
import { DEFAULT_EXERCISES } from '../data/exerciseLibrary.js';

const STOP = new Set(['the', 'a', 'an']);
const tokens = (name) => [...new Set(String(name).toLowerCase().replace(/[^a-z0-9 ]+/g, ' ').split(/\s+/)
  .filter(w => w && !STOP.has(w)).map(w => w.replace(/s$/, '')))].sort().join(' ');

const GUESS = [
  ['Chest', /bench|chest|fly|crossover|push.?up|pec|dip/], ['Back', /row|pull.?up|pulldown|lat |deadlift|chin/],
  ['Shoulders', /shoulder|overhead|press.*(military)|lateral|delt|shrug|face pull/], ['Arms', /curl|tricep|bicep|skull|extension|pushdown/],
  ['Legs', /squat|lunge|leg|calf|glute|hip thrust|hamstring|quad/], ['Core', /plank|crunch|sit.?up|ab |core|twist|raise.*hang/],
  ['Cardio', /run|bike|cycl|row.*machine|jump|burpee|walk|swim|elliptical/]
];
const guessGroup = (name) => { const n = name.toLowerCase(); const hit = GUESS.find(([, re]) => re.test(n)); return hit ? hit[0] : 'Core'; };

const num = (v) => { const n = parseFloat(String(v || '').replace(',', '.')); return Number.isFinite(n) ? n : 0; };

function parseDuration(text) {
  const t = String(text || '');
  const h = (t.match(/(\d+)\s*h/) || [])[1], m = (t.match(/(\d+)\s*m/) || [])[1], s = (t.match(/(\d+)\s*s/) || [])[1];
  return (parseInt(h || 0, 10) * 3600) + (parseInt(m || 0, 10) * 60) + parseInt(s || 0, 10);
}

const effortFromRpe = (rpe) => { const r = num(rpe); return !r ? undefined : r <= 6 ? 1 : r <= 8 ? 2 : 3; };

const hash = (s) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0; return Math.abs(h).toString(36); };

// units: 'metric' | 'imperial' (Hevy exports kilograms)
export function importWorkoutCsv(text, { units = 'metric', existingCustom = [] } = {}) {
  const rows = parseCsv(text);
  if (rows.length < 2) throw new Error('The file is empty');
  const head = rows[0].map(h => h.trim().toLowerCase());
  const col = (...names) => names.map(n => head.indexOf(n)).find(i => i >= 0) ?? -1;
  const strong = head.includes('exercise name') && head.includes('set order');
  const hevy = head.includes('exercise_title') && head.includes('start_time');
  if (!strong && !hevy) throw new Error('This does not look like a Strong or Hevy export');

  const c = strong
    ? { date: col('date'), name: col('workout name'), dur: col('duration'), ex: col('exercise name'), set: col('set order'), w: col('weight'), reps: col('reps'), secs: col('seconds'), rpe: col('rpe'), notes: col('workout notes') }
    : { date: col('start_time'), end: col('end_time'), name: col('title'), ex: col('exercise_title'), set: col('set_type'), w: col('weight_kg'), reps: col('reps'), secs: col('duration_seconds'), rpe: col('rpe'), notes: col('description') };

  const lib = new Map(DEFAULT_EXERCISES.map(e => [tokens(e.name), e.id]));
  existingCustom.forEach(e => lib.set(tokens(e.name), e.id));
  const customs = new Map();
  const groups = new Map();

  rows.slice(1).forEach(r => {
    const when = r[c.date]; const exName = (r[c.ex] || '').trim();
    if (!when || !exName) return;
    const key = `${when}|${r[c.name]}`;
    if (!groups.has(key)) groups.set(key, { when, name: r[c.name] || 'Workout', dur: strong ? parseDuration(r[c.dur]) : 0, end: hevy ? r[c.end] : null, notes: r[c.notes] || '', rows: [] });
    groups.get(key).rows.push(r);
  });

  let total = 0;
  const sessions = [];
  groups.forEach(g => {
    const date = new Date(g.when.includes('T') || /^\d{4}-\d\d-\d\d \d/.test(g.when) ? g.when.replace(' ', 'T') : g.when);
    if (isNaN(date)) return;
    const byEx = new Map();
    g.rows.forEach(r => {
      const exName = r[c.ex].trim();
      let id = lib.get(tokens(exName));
      if (!id) {
        id = `custom-imp-${tokens(exName).replace(/ /g, '-')}`;
        if (!customs.has(id)) customs.set(id, { id, name: exName, muscleGroup: guessGroup(exName), secondaryMuscles: [], difficulty: 'Intermediate', equipment: 'Other', tracking: 'weight', timeBased: false, description: 'Imported exercise.', instructions: [] });
        lib.set(tokens(exName), id);
      }
      if (!byEx.has(id)) byEx.set(id, { exerciseId: id, sets: [], warmups: [] });
      const weightRaw = num(r[c.w]);
      const weight = hevy && units === 'imperial' ? Math.round(weightRaw * 2.20462 * 10) / 10 : weightRaw;
      const kind = String(r[c.set] || '').toLowerCase();
      const warm = strong ? kind === 'w' : kind === 'warmup';
      const set = { reps: num(r[c.reps]), weight, duration: num(r[c.secs]), completed: true };
      const eff = effortFromRpe(r[c.rpe]);
      if (eff && !warm) set.effort = eff;
      (warm ? byEx.get(id).warmups : byEx.get(id).sets).push(set);
    });
    const exercises = [...byEx.values()].filter(e => e.sets.length); // warm-up-only exercises are dropped
    exercises.forEach(e => { total += e.sets.length; if (!e.warmups.length) delete e.warmups; });
    // A custom exercise that was only ever timed or bodyweight logs better with a matching type
    exercises.forEach(e => {
      const cu = customs.get(e.exerciseId);
      if (!cu) return;
      if (e.sets.every(s => s.weight === 0 && s.reps === 0 && s.duration > 0)) { cu.tracking = 'time'; cu.timeBased = true; }
      else if (e.sets.every(s => s.weight === 0)) cu.tracking = 'reps';
    });
    let duration = g.dur;
    if (g.end) { const e = new Date(g.end); if (!isNaN(e)) duration = Math.max(0, Math.round((e - date) / 1000)); }
    if (exercises.length) sessions.push({
      id: `import-${hash(`${g.when}|${g.name}`)}`, routineId: null, routineName: g.name, category: 'Custom',
      date: date.toISOString(), duration, exercises, notes: g.notes, prs: []
    });
  });

  sessions.sort((a, b) => new Date(a.date) - new Date(b.date));
  const customExercises = [...customs.values()];
  return { sessions, customExercises, summary: { workouts: sessions.length, sets: total, newExercises: customExercises.length, source: strong ? 'Strong' : 'Hevy' } };
}
