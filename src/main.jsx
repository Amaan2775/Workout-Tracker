import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource-variable/instrument-sans';
import '@fontsource-variable/red-hat-mono';
import './styles/tokens.css';
import { Capacitor } from '@capacitor/core';
import App from './App.jsx';
import { startNativeSync } from './lib/native.js';
import ErrorBoundary from './components/ErrorBoundary.jsx';

createRoot(document.getElementById('root')).render(<StrictMode><ErrorBoundary><App /></ErrorBoundary></StrictMode>);

startNativeSync();

// Fade the launch splash out once the app is up (it stays at least 1.2s so the animation plays)
const splash = document.getElementById('splash');
if (splash) {
  const wait = Math.max(0, 1200 - performance.now());
  setTimeout(() => {
    splash.classList.add('hide');
    setTimeout(() => splash.remove(), 320);
  }, wait);
}

// The Android app ships its files inside the APK, so it needs no service worker
if ('serviceWorker' in navigator && !Capacitor.isNativePlatform() && import.meta.env.PROD && location.protocol !== 'file:') {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => {});
  });
}
