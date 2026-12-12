import { Capacitor, registerPlugin } from '@capacitor/core';

const REPO = 'Amaan2775/Workout-Tracker';
const AppUpdate = registerPlugin('AppUpdate');

export const canSelfUpdate = () => Capacitor.isNativePlatform();

// Installed version name, or null in a browser
export async function installedVersion() {
  if (!canSelfUpdate()) return null;
  try { return (await AppUpdate.getVersion()).versionName; } catch { return null; }
}

// "1.2.0" -> [1,2,0]; anything non numeric (like 0.0.0-dev) counts as 0
const parts = (v) => String(v || '0').replace(/^v/, '').split('-')[0].split('.').map(n => parseInt(n, 10) || 0);
export function isNewer(latest, current) {
  const a = parts(latest), b = parts(current);
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
  }
  return false;
}

// Looks up the latest GitHub release. Resolves { latest, available, apkUrl, notes, pageUrl }
export async function checkForUpdate() {
  const res = await fetch(`https://api.github.com/repos/${REPO}/releases/latest`, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`GitHub answered ${res.status}`);
  const rel = await res.json();
  const latest = String(rel.tag_name || '').replace(/^v/, '');
  const apk = (rel.assets || []).find(a => /\.apk$/i.test(a.name) && !/debug/i.test(a.name)) || (rel.assets || []).find(a => /\.apk$/i.test(a.name));
  const current = await installedVersion();
  return {
    latest, current,
    available: current ? isNewer(latest, current) : false,
    apkUrl: apk ? apk.browser_download_url : null,
    notes: rel.body || '', pageUrl: rel.html_url
  };
}

// Downloads the APK and opens the system installer. onProgress gets 0-100.
// Resolves { needsPermission }. When true the user was sent to allow installs and must tap again.
export async function downloadAndInstall(url, onProgress) {
  const sub = await AppUpdate.addListener('progress', e => onProgress && onProgress(e.percent));
  try { return await AppUpdate.downloadAndInstall({ url }); }
  finally { sub.remove(); }
}
