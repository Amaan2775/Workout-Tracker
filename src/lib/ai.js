import { getAllExercises } from '../data/exerciseLibrary.js';
import { generateId, getAllData } from './storage.js';
import { weekSummary } from './stats.js';

// Calls the Anthropic Messages API straight from the device with the user's own key.
// The key lives in settings.aiKey and is left out of backups (see backup.js).
const API = 'https://api.anthropic.com/v1/messages';

export const AI_MODELS = [
  { id: 'claude-sonnet-5-5', label: 'Sonnet 5.5 (better plans)' },
  { id: 'claude-haiku-5-5', label: 'Haiku 5.5 (faster, cheaper)' }
];

export const hasAiKey = (settings) => !!(settings && settings.aiKey && settings.aiKey.trim());

async function ask({ system, prompt, maxTokens = 800 }) {
  const { settings } = getAllData();
  if (!hasAiKey(settings)) throw new Error('NO_KEY');
  let res;
  try {
    res = await fetch(API, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        'x-api-key': settings.aiKey.trim(),
        'anthropic-version': '2023-06-01',
        'anthropic-dangerous-direct-browser-access': 'true'
      },
      body: JSON.stringify({
        model: settings.aiModel || AI_MODELS[0].id,
        max_tokens: maxTokens,
        system,
        messages: [{ role: 'user', content: prompt }]
      })
    });
  } catch { throw new Error('Could not reach the AI service. Check your connection.'); }
  if (res.status === 401) throw new Error('The API key was rejected. Check it in Settings.');
  if (res.status === 429) throw new Error('Too many requests. Try again in a minute.');
  if (!res.ok) throw new Error(`The AI service returned an error (${res.status}).`);
  const body = await res.json();
  return (body.content || []).filter(b => b.type === 'text').map(b => b.text).join('').trim();
}

/* ---------- Weekly insights ---------- */

function digest() {
  const { sessions, profile, bodyProgress, settings } = getAllData();
  const unit = settings.units === 'imperial' ? 'lbs' : 'kg';
  const weeks = [0, 1, 2, 3].map(i => ({ weeksAgo: i, ...weekSummary(sessions, i) }));
  // Best working set per exercise over the last 8 weeks, with the earlier best for comparison
  const cutoff = Date.now() - 56 * 86400000;
  const lifts = {};
  sessions.forEach(s => s.exercises.forEach(e => {
    const best = (e.sets || []).reduce((m, x) => Math.max(m, x.weight || 0), 0);
    const ex = getAllExercises().find(a => a.id === e.exerciseId);
    const name = ex ? ex.name : e.exerciseId;
    const l = lifts[name] || (lifts[name] = { name, recent: 0, earlier: 0, sessions: 0 });
    if (new Date(s.date).getTime() >= cutoff) { l.recent = Math.max(l.recent, best); l.sessions++; } else l.earlier = Math.max(l.earlier, best);
  }));
  return {
    unit,
    goal: profile.goal, weeklyTarget: profile.weeklyTarget, targetWeight: profile.targetWeight,
    weeks,
    lifts: Object.values(lifts).filter(l => l.sessions).sort((a, b) => b.sessions - a.sessions).slice(0, 8),
    bodyWeight: bodyProgress.slice(-6).map(b => ({ date: b.date.slice(0, 10), weight: b.weight })),
    totalWorkouts: sessions.length
  };
}

export async function weeklyInsight() {
  const data = digest();
  if (!data.totalWorkouts) throw new Error('Log a workout first, then ask for a review.');
  const text = await ask({
    system: 'You are a calm, practical strength coach inside a workout tracker. Write plain text only: no markdown, no lists, no emoji, no exclamation marks. Write 3 to 5 short sentences. Say what went well, then the one thing to change next week. Use only the numbers given. Never give medical advice.',
    prompt: `Review my training. Week 0 is this week so far (the week is still going), week 1 is last week. Weights are in ${data.unit}.\n${JSON.stringify(data)}`,
    maxTokens: 400
  });
  return text;
}

/* ---------- Plan builder ---------- */

export async function buildPlan({ goal, days, minutes, equipment, notes }) {
  const library = getAllExercises();
  const catalog = library.map(e => `${e.id}|${e.name}|${e.equipment}|${e.muscleGroup}`).join('\n');
  const raw = await ask({
    system: 'You design workout routines for a tracker app. Reply with JSON only, no prose and no code fences. Shape: {"routines":[{"name":string,"exercises":[{"exerciseId":string,"sets":number,"reps":number|null,"duration":number|null}]}]}. Use only exerciseId values from the catalog. Use "reps" for rep exercises and "duration" (seconds) for timed ones, the other one null. Give each routine a short plain name. Keep each routine within the time given.',
    prompt: `Goal: ${goal}\nTraining days per week: ${days}\nMinutes per session: ${minutes}\nEquipment available: ${equipment}\n${notes ? `Notes: ${notes}\n` : ''}Make ${days} routines, one per training day (or fewer if days repeat).\n\nCatalog (id|name|equipment|muscle):\n${catalog}`,
    maxTokens: 2500
  });
  let parsed;
  try { parsed = JSON.parse(raw.slice(raw.indexOf('{'), raw.lastIndexOf('}') + 1)); }
  catch { throw new Error('The AI answer could not be read. Try again.'); }
  const ids = new Map(library.map(e => [e.id, e]));
  const { settings } = getAllData();
  const routines = (parsed.routines || []).map(r => ({
    id: generateId(),
    name: String(r.name || 'Routine').slice(0, 40),
    category: 'Custom',
    createdAt: new Date().toISOString(),
    exercises: (r.exercises || []).filter(x => ids.has(x.exerciseId)).map(x => {
      const timed = x.duration != null && x.reps == null;
      return {
        exerciseId: x.exerciseId,
        sets: Math.min(10, Math.max(1, Math.round(x.sets) || 3)),
        reps: timed ? null : Math.min(50, Math.max(1, Math.round(x.reps) || 10)),
        duration: timed ? Math.min(600, Math.max(5, Math.round(x.duration) || 30)) : null,
        rest: settings.defaultRest, notes: ''
      };
    })
  })).filter(r => r.exercises.length);
  if (!routines.length) throw new Error('The AI did not return a usable plan. Try again.');
  return routines;
}
