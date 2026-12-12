import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { playBeep } from '../lib/feedback.js';
import { getActiveSession } from '../lib/storage.js';

const UIContext = createContext(null);
export const useUI = () => useContext(UIContext);

export const THEMES = ['bordeaux', 'oat'];
export const THEME_COLORS = { bordeaux: '#4A1824', oat: '#EEE5DA' };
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
  const [rest, setRest] = useState({ active: false, remaining: 0, total: 0 });
  const restDone = useRef(null);

  const stopRest = useCallback(() => setRest(r => ({ ...r, active: false })), []);

  const startRestTimer = useCallback((seconds, onComplete) => {
    restDone.current = onComplete || null;
    setRest({ active: true, remaining: seconds, total: seconds });
  }, []);

  const skipRestTimer = useCallback(() => {
    stopRest();
    if (restDone.current) restDone.current();
  }, [stopRest]);

  const addRestTime = useCallback((s = 15) => {
    setRest(r => ({ ...r, remaining: r.remaining + s, total: r.total + s }));
  }, []);

  useEffect(() => {
    if (!rest.active) return;
    const id = setInterval(() => {
      setRest(r => (r.remaining <= 1 ? { ...r, remaining: 0, active: false } : { ...r, remaining: r.remaining - 1 }));
    }, 1000);
    return () => clearInterval(id);
  }, [rest.active]);

  // Fire the completion callback when the countdown reaches zero on its own
  const prevActive = useRef(false);
  useEffect(() => {
    if (prevActive.current && !rest.active && rest.remaining === 0) {
      playBeep();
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
