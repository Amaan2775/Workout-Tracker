import { App as CapApp } from '@capacitor/app';
import { closeTop } from './backStack.js';
// Android-only features, all safe to call in a browser (they do nothing or fall back).
import { Capacitor, registerPlugin } from '@capacitor/core';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { LocalNotifications } from '@capacitor/local-notifications';
import { getAllData, subscribe } from './storage.js';
import { calculateStreak, getThisWeekSessions } from './stats.js';
import { suggestRoutine } from './suggestions.js';
import { autoBackupIfDue } from './backup.js';

const native = () => Capacitor.isNativePlatform();
const Native = registerPlugin('Native');

const REST_ID = 1001;
const REMINDER_ID = 2001;

// ----- Haptics -----
// kind: 'tap' (set ticked), 'success' (record), 'heavy' (rest over)
export function haptic(kind = 'tap') {
  try {
    if (!native()) { if (navigator.vibrate) navigator.vibrate(kind === 'tap' ? 10 : kind === 'heavy' ? 60 : [20, 40, 20]); return; }
    if (kind === 'success') Haptics.notification({ type: NotificationType.Success });
    else Haptics.impact({ style: kind === 'heavy' ? ImpactStyle.Heavy : ImpactStyle.Light });
  } catch { /* no haptics */ }
}

// ----- Keep screen on during a workout -----
export function keepAwake(on) {
  if (native()) Native.keepAwake({ on }).catch(() => {});
}

// ----- Notifications -----
let permitted = null;
export async function ensureNotifyPermission() {
  if (!native()) return false;
  if (permitted !== null) return permitted;
  try {
    let p = await LocalNotifications.checkPermissions();
    if (p.display === 'prompt' || p.display === 'prompt-with-rationale') p = await LocalNotifications.requestPermissions();
    permitted = p.display === 'granted';
  } catch { permitted = false; }
  return permitted;
}

// A notification that fires when the rest ends, even with the phone locked
export async function scheduleRestNotification(seconds) {
  if (!native() || !(await ensureNotifyPermission())) return;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: REST_ID }] });
    await LocalNotifications.schedule({
      notifications: [{
        id: REST_ID, title: 'Rest is over', body: 'Time for your next set.',
        schedule: { at: new Date(Date.now() + seconds * 1000), allowWhileIdle: true }
      }]
    });
  } catch { /* ignore */ }
}

export function cancelRestNotification() {
  if (native()) LocalNotifications.cancel({ notifications: [{ id: REST_ID }] }).catch(() => {});
}

// Daily reminder at settings.reminderTime. Skips today when a workout is already logged.
let reminderSig = '';
async function syncReminder(data) {
  const s = data.settings || {};
  const on = !!s.reminderEnabled;
  const time = s.reminderTime || '18:00';
  const trainedToday = (data.sessions || []).some(x => new Date(x.date).toDateString() === new Date().toDateString());
  const sig = `${on}|${time}|${trainedToday}|${new Date().toDateString()}`;
  if (sig === reminderSig) return;
  reminderSig = sig;
  try {
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] });
    if (!on || !(await ensureNotifyPermission())) return;
    const [h, m] = time.split(':').map(n => parseInt(n, 10) || 0);
    const at = new Date();
    at.setHours(h, m, 0, 0);
    if (trainedToday || at.getTime() <= Date.now()) at.setDate(at.getDate() + 1);
    await LocalNotifications.schedule({
      notifications: [{
        id: REMINDER_ID, title: 'Time to train', body: 'Your workout is waiting.',
        schedule: { at, repeats: true, every: 'day', allowWhileIdle: true }
      }]
    });
  } catch { /* ignore */ }
}

// ----- Home-screen widget -----
let widgetSig = '';
function syncWidget(data) {
  const sessions = data.sessions || [];
  const next = suggestRoutine(data.routines || [], sessions);
  const active = data.activeSession;
  const payload = {
    title: active ? (active.routineName || 'Workout') : next ? next.routine.name : 'Start a workout',
    subtitle: active ? 'Workout in progress' : next ? `${(next.routine.exercises || []).length} exercises` : 'Tap to open',
    week: getThisWeekSessions(sessions),
    target: (data.profile && data.profile.weeklyTarget) || 3,
    streak: calculateStreak(sessions),
    active: !!active
  };
  const sig = JSON.stringify(payload);
  if (sig === widgetSig) return;
  widgetSig = sig;
  Native.setWidgetData(payload).catch(() => {});
}

// Call once at startup. Re-syncs reminder and widget whenever the data changes.
// Android back gesture: close the open sheet, else go to the previous page, else leave the app
function handleBackButton() {
  if (Capacitor.getPlatform() !== 'android') return;
  CapApp.addListener('backButton', ({ canGoBack }) => {
    if (closeTop()) return;
    if (canGoBack) window.history.back();
    else CapApp.minimizeApp();
  });
}

export function startNativeSync() {
  handleBackButton();
  if (!native()) return;
  let t = null;
  const run = () => { const d = getAllData(); syncReminder(d); syncWidget(d); autoBackupIfDue(d); };
  run();
  subscribe(() => { clearTimeout(t); t = setTimeout(run, 800); });
}
