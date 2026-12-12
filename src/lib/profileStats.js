import { getExerciseById, getTracking } from '../data/exerciseLibrary.js';
import { getMuscleGroupDistribution } from './stats.js';

export const GOALS = [
  { value: 'general', label: 'General fitness' },
  { value: 'strength', label: 'Get stronger' },
  { value: 'muscle', label: 'Build muscle' },
  { value: 'fat-loss', label: 'Lose fat' },
  { value: 'endurance', label: 'Endurance' }
];

export function goalLabel(value) {
  const g = GOALS.find(x => x.value === value);
  return g ? g.label : 'General fitness';
}

export function initials(name) {
  const parts = (name || '').trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '';
  return (parts[0][0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}

// weight is in the user's unit (kg or lbs), height in cm
export function calcBmi(weight, heightCm, units) {
  if (!weight || !heightCm) return null;
  const kg = units === 'metric' ? weight : weight / 2.20462;
  const m = heightCm / 100;
  return kg / (m * m);
}

export function bmiCategory(bmi) {
  if (bmi == null) return '';
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Healthy range';
  if (bmi < 30) return 'Overweight';
  return 'Obese range';
}

// Height input in the user's unit <-> stored centimetres
export const heightToDisplay = (cm, units) => (cm == null ? '' : units === 'metric' ? Math.round(cm) : Math.round((cm / 2.54) * 10) / 10);
export const heightFromInput = (value, units) => {
  const n = parseFloat(value);
  if (!n) return null;
  return units === 'metric' ? n : n * 2.54;
};

// Volume = sum of weight x reps over completed sets (band levels excluded: not a real load)
export function totalVolume(sessions) {
  let total = 0;
  sessions.forEach(s => s.exercises.forEach(ex => {
    if (getTracking(getExerciseById(ex.exerciseId)) === 'band') return;
    (ex.sets || []).forEach(set => { if (set.completed) total += (set.weight || 0) * (set.reps || 0); });
  }));
  return Math.round(total);
}

export function totalPRs(sessions) {
  return sessions.reduce((sum, s) => sum + ((s.prs && s.prs.length) || 0), 0);
}

export function favoriteMuscle(sessions) {
  const counts = getMuscleGroupDistribution(sessions);
  const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];
  return top && top[1] > 0 ? top[0] : null;
}

export function firstSessionDate(sessions) {
  if (!sessions.length) return null;
  return sessions.reduce((min, s) => (new Date(s.date) < new Date(min) ? s.date : min), sessions[0].date);
}

// Backup is "due" 14 days after the last one, or never done once there is history
export function backupDue(profile, sessions) {
  if (sessions.length === 0) return false;
  if (!profile.lastBackupAt) return true;
  return Date.now() - new Date(profile.lastBackupAt).getTime() > 14 * 86400000;
}

// Progress from first logged weight toward target weight, 0-100, in either direction. null when not set up.
export function weightGoalProgress(bodyProgress, profile) {
  if (!bodyProgress || bodyProgress.length === 0 || !profile.targetWeight) return null;
  const first = bodyProgress[0].weight;
  const last = bodyProgress[bodyProgress.length - 1].weight;
  if (first === profile.targetWeight) return last === profile.targetWeight ? 100 : 0;
  return Math.max(0, Math.min(100, ((last - first) / (profile.targetWeight - first)) * 100));
}
