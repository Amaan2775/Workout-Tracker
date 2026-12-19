import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { playBeep } from '../lib/feedback.js';
import { cancelRestNotification, haptic, scheduleRestNotification } from '../lib/native.js';
import { getActiveSession } from '../lib/storage.js';
import { closeTop } from '../lib/backStack.js';

const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

export const THEMES = ['bordeaux', 'oat'];
export const THEME_COLORS = { bordeaux: '#161920', oat: '#FFFFFF' };
const THEME_KEY = 'workout-tracker-theme';

export function normalizeTheme(t) {
  // Retired theme names map onto the two that remain
  if (['light', 'cornflower'].includes(t)) return 'oat';
  return THEMES.includes(t) ? t : 'bordeaux';
}

export function readStoredTheme() {
  try { return normalizeTheme(localStorage.getItem(THEME_KEY)); } catch { return 'bordeaux'; }
}

function paintTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  try { localStorage.setItem(THEME_KEY, theme); } catch { /* storage unavailable */ }
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute('content', THEME_COLORS[theme]);
}

export function UIProvider({ children }) {
  const [page, setPageState] = useState('today');
  const pageRef = useRef('today');

  // Pages are history entries, so the phone's back button steps back through them
  const setPage = useCallback((next) => {
    if (next === pageRef.current) return;
    pageRef.current = next;
    window.history.pushState({ page: next }, '');
    setPageState(next);
  }, []);

  useEffect(() => {
    window.history.replaceState({ page: 'today' }, '');
    const onPop = (e) => {
      // Browser back with a sheet open: close it and stay on this page
      if (closeTop()) { window.history.pushState({ page: pageRef.current }, ''); return; }
      let next = (e.state && e.state.page) || 'today';
      if (next === 'workout' && !getActiveSession()) { next = 'today'; window.history.replaceState({ page: next }, ''); }
      pageRef.current = next;
      setPageState(next);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  // ----- Theme -----
  const [theme, setThemeState] = useState(readStoredTheme);
  // Charts re-read their colors only after the reveal finishes, so the switch itself stays cheap
  const [chartTheme, setChartTheme] = useState(theme);

  const setTheme = useCallback((next, origin) => {
    next = normalizeTheme(next);
    const root = document.documentElement;
    if (root.getAttribute('data-theme') === next) return;

    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const apply = () => flushSync(() => { paintTheme(next); setThemeState(next); });

    if (!document.startViewTransition || reduce) {
      apply();
      setChartTheme(next);
      return;
    }

    const x = origin && origin.clientX != null ? origin.clientX : window.innerWidth / 2;
    const y = origin && origin.clientY != null ? origin.clientY : window.innerHeight / 2;
    const r = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
    root.style.setProperty('--vt-x', `${x}px`);
    root.style.setProperty('--vt-y', `${y}px`);
    root.style.setProperty('--vt-r', `${r}px`);

    const t = document.startViewTransition(apply);
    t.finished.finally(() => setChartTheme(next));
  }, []);

  const toggleTheme = useCallback((origin) => {
    setTheme(THEMES[(THEMES.indexOf(readStoredTheme()) + 1) % THEMES.length], origin);
  }, [setTheme]);

  // ----- Toasts -----
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  const showToast = useCallback((message, type = 'info', duration = 3000) => {
    const id = ++toastId.current;
    setToasts(list => [...list, { id, message, type, removing: false }]);
    setTimeout(() => setToasts(list => list.map(t => (t.id === id ? { ...t, removing: true } : t))), duration);
    setTimeout(() => setToasts(list => list.filter(t => t.id !== id)), duration + 120);
  }, []);

  // ----- Confirm dialog -----
  const [confirmCfg, setConfirmCfg] = useState(null);
  const showConfirm = useCallback((title, message, onConfirm, confirmText = 'Confirm', danger = false) => {
    setConfirmCfg({ title, message, onConfirm, confirmText, danger });
  }, []);
  const closeConfirm = useCallback(() => setConfirmCfg(null), []);

  // ----- Rest timer -----
  const [rest, setRest] = useState({ active: false, remaining: 0, total: 0, id: 0, onEffort: null, endAt: 0 });
  const restDone = useRef(null);

  const stopRest = useCallback(() => setRest(r => ({ ...r, active: false })), []);

  // onEffort(1|2|3), optional: lets the rest bar ask "how was that set?"
  const startRestTimer = useCallback((seconds, onComplete, onEffort) => {
    restDone.current = onComplete || null;
    setRest(r => ({ active: true, remaining: seconds, total: seconds, id: r.id + 1, onEffort: onEffort || null, endAt: Date.now() + seconds * 1000 }));
    scheduleRestNotification(seconds);
  }, []);

  const skipRestTimer = useCallback(() => {
    stopRest();
    cancelRestNotification();
    if (restDone.current) restDone.current();
  }, [stopRest]);

  const addRestTime = useCallback((s = 15) => {
    setRest(r => {
      const endAt = r.endAt + s * 1000;
      scheduleRestNotification(Math.max(1, Math.round((endAt - Date.now()) / 1000)));
      return { ...r, remaining: r.remaining + s, total: r.total + s, endAt };
    });
  }, []);

  useEffect(() => {
    if (!rest.active) return;
    // Count from the end time, so a throttled background timer still shows the right number
    const id = setInterval(() => {
      setRest(r => {
        const left = Math.max(0, Math.ceil((r.endAt - Date.now()) / 1000));
        if (left <= 0) return { ...r, remaining: 0, active: false };
        return left === r.remaining ? r : { ...r, remaining: left };
      });
    }, 250);
    return () => clearInterval(id);
  }, [rest.active]);

  // Fire the completion callback when the countdown reaches zero on its own
  const prevActive = useRef(false);
  useEffect(() => {
    if (prevActive.current && !rest.active && rest.remaining === 0) {
      playBeep();
      haptic('heavy');
      cancelRestNotification();
      if (restDone.current) restDone.current();
    }
    prevActive.current = rest.active;
  }, [rest.active, rest.remaining]);

  const value = useMemo(() => ({
    page, setPage,
    theme, chartTheme, setTheme, toggleTheme,
    toasts, showToast,
    confirmCfg, showConfirm, closeConfirm,
    rest, startRestTimer, skipRestTimer, addRestTime
  }), [page, theme, chartTheme, setTheme, toggleTheme, toasts, showToast,
       confirmCfg, showConfirm, closeConfirm, rest, startRestTimer, skipRestTimer, addRestTime]);

  return <UIContext.Provider value={value}>{children}</UIContext.Provider>;
}
