// ============================================
// STORAGE MODULE — localStorage CRUD Helpers
// ============================================

export const STORAGE_KEY = 'workout-tracker-data';

export const DEFAULT_DATA = {
  routines: [],
  sessions: [],
  bodyProgress: [],
  customExercises: [], // Custom exercises added by the user
  settings: {
    theme: 'dark',
    units: 'metric',
    defaultRest: 60,
    enableRestTimer: true
  },
  // One local profile per device. No account, nothing leaves the device.
  profile: {
    name: '',
    heightCm: null,
    birthYear: null,
    goal: 'general',       // general | strength | muscle | fat-loss | endurance
    weeklyTarget: 3,       // sessions per week
    targetWeight: null,    // in the user's current weight unit
    createdAt: null,
    lastBackupAt: null
  },
  activeSession: null,
  onboardingComplete: false
};

/**
 * Get all app data from localStorage
 */
export function getAllData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA };
    const data = JSON.parse(raw);
    // Merge with defaults to ensure all keys exist
    return {
      ...DEFAULT_DATA,
      ...data,
      settings: { ...DEFAULT_DATA.settings, ...(data.settings || {}) },
      profile: { ...DEFAULT_DATA.profile, ...(data.profile || {}) }
    };
  } catch (e) {
    console.error('Failed to read localStorage:', e);
    return { ...DEFAULT_DATA };
  }
}

/**
 * Save all app data to localStorage
 */
export function saveAllData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    emit();
    return true;
  } catch (e) {
    if (e.name === 'QuotaExceededError' || e.code === 22) {
      console.error('localStorage quota exceeded!');
      return false;
    }
    console.error('Failed to save to localStorage:', e);
    return false;
  }
}

/**
 * Get a specific section of data
 */
export function getData(key) {
  const data = getAllData();
  return data[key];
}

/**
 * Set a specific section of data
 */
export function setData(key, value) {
  const data = getAllData();
  data[key] = value;
  return saveAllData(data);
}

// ===== Routines =====

export function getRoutines() {
  return getData('routines') || [];
}

export function saveRoutine(routine) {
  const routines = getRoutines();
  const idx = routines.findIndex(r => r.id === routine.id);
  if (idx >= 0) {
    routines[idx] = routine;
  } else {
    routines.push(routine);
  }
  return setData('routines', routines);
}

export function deleteRoutine(id) {
  const routines = getRoutines().filter(r => r.id !== id);
  return setData('routines', routines);
}

export function getRoutineById(id) {
  return getRoutines().find(r => r.id === id);
}

// ===== Sessions =====

export function getSessions() {
  return getData('sessions') || [];
}

export function saveSession(session) {
  const sessions = getSessions();
  const idx = sessions.findIndex(s => s.id === session.id);
  if (idx >= 0) {
    sessions[idx] = session;
  } else {
    sessions.push(session);
  }
  return setData('sessions', sessions);
}

export function deleteSession(id) {
  const sessions = getSessions().filter(s => s.id !== id);
  return setData('sessions', sessions);
}

// ===== Custom Exercises =====

export function getCustomExercises() {
  return getData('customExercises') || [];
}

export function saveCustomExercise(exercise) {
  const exercises = getCustomExercises();
  exercises.push(exercise);
  return setData('customExercises', exercises);
}

// ===== Active Session =====

export function getActiveSession() {
  return getData('activeSession');
}

export function saveActiveSession(session) {
  return setData('activeSession', session);
}

export function clearActiveSession() {
  return setData('activeSession', null);
}

// ===== Body Progress =====

export function getBodyProgress() {
  return getData('bodyProgress') || [];
}

export function saveBodyEntry(entry) {
  const progress = getBodyProgress();
  const idx = progress.findIndex(p => p.date === entry.date);
  if (idx >= 0) {
    progress[idx] = entry;
  } else {
    progress.push(entry);
    progress.sort((a, b) => new Date(a.date) - new Date(b.date));
  }
  return setData('bodyProgress', progress);
}

export function deleteBodyEntry(date) {
  const progress = getBodyProgress().filter(p => p.date !== date);
  return setData('bodyProgress', progress);
}

// ===== Settings =====

export function getSettings() {
  return getData('settings') || DEFAULT_DATA.settings;
}

export function updateSettings(updates) {
  const settings = { ...getSettings(), ...updates };
  return setData('settings', settings);
}

// ===== Profile =====

export function getProfile() {
  return { ...DEFAULT_DATA.profile, ...(getData('profile') || {}) };
}

export function updateProfile(updates) {
  const current = getProfile();
  const next = { ...current, ...updates };
  if (!next.createdAt) next.createdAt = new Date().toISOString();
  return setData('profile', next);
}

// ===== Onboarding =====

export function isOnboardingComplete() {
  return getData('onboardingComplete') === true;
}

export function completeOnboarding() {
  return setData('onboardingComplete', true);
}

// ===== Export / Import =====

export function exportData() {
  updateProfile({ lastBackupAt: new Date().toISOString() });
  const data = getAllData();
  // Remove active session from export
  const { activeSession, ...exportData } = data;
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `workout-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

export function importData(jsonString, mode = 'replace') {
  try {
    const imported = JSON.parse(jsonString);
    if (mode === 'replace') {
      const merged = {
        ...DEFAULT_DATA, ...imported,
        settings: { ...DEFAULT_DATA.settings, ...(imported.settings || {}) },
        profile: { ...DEFAULT_DATA.profile, ...(imported.profile || {}) }
      };
      saveAllData(merged);
    } else {
      // Merge mode
      const current = getAllData();
      const mergeArray = (a, b, key = 'id') => {
        const map = new Map(a.map(item => [item[key], item]));
        b.forEach(item => map.set(item[key], item));
        return Array.from(map.values());
      };
      current.routines = mergeArray(current.routines, imported.routines || []);
      current.sessions = mergeArray(current.sessions, imported.sessions || []);
      current.bodyProgress = mergeArray(current.bodyProgress, imported.bodyProgress || [], 'date');
      current.customExercises = mergeArray(current.customExercises || [], imported.customExercises || []);
      current.settings = { ...current.settings, ...(imported.settings || {}) };
      // Keep this device's profile unless it is still empty
      if (!current.profile.name && imported.profile) current.profile = { ...current.profile, ...imported.profile };
      saveAllData(current);
    }
    return true;
  } catch (e) {
    console.error('Import failed:', e);
    return false;
  }
}

export function clearAllData() {
  localStorage.removeItem(STORAGE_KEY);
  emit();
}

// ===== Helpers =====

export function generateId() {
  return 'id-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 9);
}


// ===== Change subscription (for React's useSyncExternalStore) =====

const listeners = new Set();
let snapshot = null;

function emit() {
  snapshot = null;
  listeners.forEach(fn => fn());
}

export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Stable reference until the next write, as useSyncExternalStore requires
export function getSnapshot() {
  if (!snapshot) snapshot = getAllData();
  return snapshot;
}

// Other tabs writing to the same key
window.addEventListener('storage', (e) => {
  if (e.key === STORAGE_KEY) emit();
});
