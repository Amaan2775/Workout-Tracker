import { Capacitor } from '@capacitor/core';
import { getAllData, updateProfile, updateSettings } from './storage.js';
import { shareFile, saveBackupToDocuments } from './files.js';
import { toCsv } from './csv.js';
import { getExerciseById } from '../data/exerciseLibrary.js';

const stamp = () => new Date().toISOString().split('T')[0];

function backupJson() {
  const { activeSession, ...rest } = getAllData(); // an unfinished workout is not part of a backup
  rest.settings = { ...rest.settings };
  delete rest.settings.aiKey; // a secret never goes into a file that gets shared
  return JSON.stringify(rest, null, 2);
}

// Export JSON through the share sheet (Android) or as a download (browser)
export async function exportJson() {
  const result = await shareFile(new Blob([backupJson()], { type: 'application/json' }), `workout-tracker-backup-${stamp()}.json`);
  updateProfile({ lastBackupAt: new Date().toISOString() });
  return result;
}

// Android: write straight into Documents/WorkoutTracker. Elsewhere: same as exportJson.
export async function backupNow() {
  if (!Capacitor.isNativePlatform()) { await exportJson(); return 'download'; }
  const path = await saveBackupToDocuments(backupJson(), `workout-tracker-backup-${stamp()}.json`);
  const now = new Date().toISOString();
  updateProfile({ lastBackupAt: now });
  updateSettings({ lastAutoBackup: now });
  return path;
}

// Run on app start and after data changes. Does nothing unless auto backup is on and due.
let running = false;
export async function autoBackupIfDue(data) {
  const s = data.settings || {};
  if (!Capacitor.isNativePlatform() || !s.autoBackup || running) return;
  const days = s.autoBackupDays || 7;
  const last = s.lastAutoBackup ? new Date(s.lastAutoBackup).getTime() : 0;
  if (Date.now() - last < days * 86400000) return;
  if ((data.sessions || []).length === 0) return;
  running = true;
  try { await backupNow(); } catch { /* try again on the next change */ } finally { running = false; }
}

// One row per set: easy to open in a spreadsheet
export async function exportCsv() {
  const { sessions, bodyProgress } = getAllData();
  const rows = [['Date', 'Workout', 'Exercise', 'Muscle group', 'Set', 'Type', 'Reps', 'Weight', 'Seconds', 'Effort']];
  sessions.forEach(s => s.exercises.forEach(e => {
    const ex = getExerciseById(e.exerciseId) || {};
    const effort = ['', 'Easy', 'Good', 'Hard'];
    [['Warm-up', e.warmups || []], ['Working', e.sets || []]].forEach(([type, list]) => list.forEach((x, i) => {
      rows.push([s.date.slice(0, 10), s.routineName, ex.name || e.exerciseId, ex.muscleGroup || '', i + 1, type, x.reps || '', x.weight || '', x.duration || '', effort[x.effort || 0]]);
    }));
  }));
  const weights = [['Date', 'Weight']].concat(bodyProgress.map(b => [b.date.slice(0, 10), b.weight]));
  await shareFile(new Blob([toCsv(rows)], { type: 'text/csv' }), `workout-tracker-sets-${stamp()}.csv`);
  if (bodyProgress.length) await shareFile(new Blob([toCsv(weights)], { type: 'text/csv' }), `workout-tracker-weight-${stamp()}.csv`);
}
