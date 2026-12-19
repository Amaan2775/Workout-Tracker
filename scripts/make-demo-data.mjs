// Writes demo-data.json: 8 weeks of sample workouts, weights and routines, dated relative to today.
// Import it in the app: Me -> Settings -> Import JSON (it merges with your data).
// Usage: node scripts/make-demo-data.mjs
import { writeFileSync } from 'node:fs';

const DAY = 86400000;
const now = Date.now();
const at = (daysAgo, hour = 18) => { const d = new Date(now - daysAgo * DAY); d.setHours(hour, 0, 0, 0); return d.toISOString(); };

const routines = [
  { id: 'demo-push', name: 'Push day', category: 'Custom', createdAt: at(60), exercises: [
    { exerciseId: 'ex-barbell-001', sets: 3, reps: 8, duration: null, rest: 90, notes: '', linkNext: true },
    { exerciseId: 'ex-shoulders-002', sets: 3, reps: 12, duration: null, rest: 60, notes: '' },
    { exerciseId: 'ex-chest-001', sets: 3, reps: 15, duration: null, rest: 60, notes: '' } ] },
  { id: 'demo-pull', name: 'Pull day', category: 'Custom', createdAt: at(60), exercises: [
    { exerciseId: 'ex-back-003', sets: 3, reps: 10, duration: null, rest: 90, notes: '' },
    { exerciseId: 'ex-arms-001', sets: 3, reps: 12, duration: null, rest: 60, notes: '' } ] },
  { id: 'demo-legs', name: 'Legs and core', category: 'Custom', createdAt: at(60), exercises: [
    { exerciseId: 'ex-legs-001', sets: 4, reps: 12, duration: null, rest: 90, notes: '' },
    { exerciseId: 'ex-legs-003', sets: 3, reps: 10, duration: null, rest: 60, notes: '' },
    { exerciseId: 'ex-core-001', sets: 3, reps: null, duration: 45, rest: 45, notes: '' } ] }
];

const set = (reps, weight, extra = {}) => ({ reps, weight, duration: 0, completed: true, ...extra });
const eff = (i) => [1, 2, 2, 3][i % 4];

// Build the workout days: Mon/Wed/Fri/Sat for 8 weeks, none in the last 2 days
const sessions = [];
let n = 0;
for (let ago = 56; ago >= 2; ago--) {
  const dow = new Date(now - ago * DAY).getDay();
  if (ago !== 2 && (![1, 3, 5, 6].includes(dow) || (dow === 6 && ago % 2))) continue; // always a workout 2 days ago
  const kind = n % 3;
  const r = routines[kind];
  const k = Math.floor(n / 3); // how many times this kind was done before
  const old = ago > 21; // records only in the older part, so the "no new record" nudge shows
  const prs = [];
  let exercises;
  if (kind === 0) {
    const bench = Math.min(60, 40 + k * 2.5); // bench stalls at 60 kg for the last sessions
    if (old && bench < 60) prs.push('ex-barbell-001');
    exercises = [
      { exerciseId: 'ex-barbell-001', warmups: [set(10, 20, { warmup: true })], sets: [set(8, bench, { effort: eff(n) }), set(8, bench, { effort: eff(n + 1) }), set(7, bench, { effort: 3 })] },
      { exerciseId: 'ex-shoulders-002', sets: [set(12, 6 + Math.floor(k / 2)), set(12, 6 + Math.floor(k / 2)), set(10, 6 + Math.floor(k / 2))] },
      { exerciseId: 'ex-chest-001', sets: [set(15 + k, 0), set(14 + k, 0), set(12 + k, 0)] }
    ];
  } else if (kind === 1) {
    const w = 12 + k;
    if (old && k % 2 === 0) prs.push('ex-back-003');
    exercises = [
      { exerciseId: 'ex-back-003', sets: [set(10, w, { effort: eff(n) }), set(10, w), set(9, w)] },
      { exerciseId: 'ex-arms-001', sets: [set(12, 8 + Math.floor(k / 2)), set(11, 8 + Math.floor(k / 2)), set(10, 8 + Math.floor(k / 2))] }
    ];
  } else {
    if (old && k % 2 === 1) prs.push('ex-legs-001');
    exercises = [
      { exerciseId: 'ex-legs-001', sets: [set(12, 0 + k * 2), set(12, 0 + k * 2), set(12, 0 + k * 2), set(10, 0 + k * 2)] },
      { exerciseId: 'ex-legs-003', sets: [set(10, 0), set(10, 0), set(10, 0)] },
      { exerciseId: 'ex-core-001', sets: [{ reps: 0, weight: 0, duration: 40 + k * 2, completed: true }, { reps: 0, weight: 0, duration: 40 + k * 2, completed: true }] }
    ];
  }
  sessions.push({
    id: `demo-s${n}`, routineId: r.id, routineName: r.name, category: 'Custom', date: at(ago), duration: 2400 + (n % 4) * 480,
    exercises, notes: '', prs
  });
  n++;
}

// Weight: about 80 kg falling to 77.5 over the 8 weeks
const bodyProgress = [];
for (let w = 8; w >= 0; w--) {
  bodyProgress.push({ id: `demo-b${w}`, date: at(w * 7 + 1, 8), weight: Math.round((77.5 + w * 0.3) * 10) / 10, bodyFat: null, bmi: null, notes: '', measurements: {} });
}

const data = {
  routines, sessions, bodyProgress,
  customExercises: [],
  settings: { units: 'metric', defaultRest: 60, enableRestTimer: true },
  profile: { name: 'Demo', heightCm: 175, heightUnit: 'ft', birthYear: 1998, goal: 'muscle', weeklyTarget: 4, targetWeight: 72, createdAt: at(60), lastBackupAt: at(1) }
};

writeFileSync('demo-data.json', JSON.stringify(data, null, 2));
console.log(`demo-data.json: ${sessions.length} workouts, ${bodyProgress.length} weigh-ins, ${routines.length} routines`);
