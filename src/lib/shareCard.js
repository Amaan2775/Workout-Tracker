import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const W = 1080;
const H = 1350;

const css = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

// Draw a 4:5 card in the current theme colors. stats: up to 4 of { value, label }.
export async function makeCard({ kicker, title, stats, footer = 'Tracked with Workout Tracker' }) {
  try {
    await Promise.all([
      document.fonts.load('600 80px "Geist Variable"'),
      document.fonts.load('500 120px "Geist Mono Variable"')
    ]);
  } catch { /* fall back to system fonts */ }

  const bg = css('--bg-primary') || '#4A1824';
  const ink = css('--text-primary') || '#F5ECEE';
  const muted = css('--text-secondary') || '#D8C7CB';
  const accent = css('--accent') || '#D4FF1A';
  const sans = '"Geist Variable", system-ui, sans-serif';
  const mono = '"Geist Mono Variable", ui-monospace, monospace';

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const g = canvas.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, W, H);

  // Barbell mark + name
  g.strokeStyle = ink; g.lineWidth = 6; g.lineCap = 'round';
  g.beginPath(); g.moveTo(104, 120); g.lineTo(168, 120); g.stroke();
  g.fillStyle = accent;
  [[88, 92, 12, 56], [104, 100, 10, 40], [160, 100, 10, 40], [172, 92, 12, 56]].forEach(([x, y, w, h]) => {
    g.beginPath(); g.roundRect(x, y, w, h, 4); g.fill();
  });
  g.fillStyle = ink; g.font = `600 36px ${sans}`; g.textBaseline = 'middle';
  g.fillText('Workout Tracker', 200, 120);

  // Kicker and title (wrapped)
  g.textBaseline = 'alphabetic';
  g.fillStyle = muted; g.font = `500 36px ${mono}`;
  g.fillText((kicker || '').toUpperCase().slice(0, 40), 88, 290);

  g.fillStyle = ink; g.font = `600 92px ${sans}`;
  const words = String(title || '').split(' ');
  const lines = []; let line = '';
  words.forEach(w => {
    const test = line ? `${line} ${w}` : w;
    if (g.measureText(test).width > W - 176 && line) { lines.push(line); line = w; } else line = test;
  });
  if (line) lines.push(line);
  lines.slice(0, 3).forEach((l, i) => g.fillText(l, 88, 400 + i * 108));

  // Stats grid, 2 columns
  const list = (stats || []).slice(0, 4);
  const top = 700;
  list.forEach((s, i) => {
    const x = 88 + (i % 2) * 468;
    const y = top + Math.floor(i / 2) * 280;
    g.strokeStyle = muted; g.globalAlpha = 0.3; g.lineWidth = 2;
    g.beginPath(); g.moveTo(x, y); g.lineTo(x + 420, y); g.stroke(); g.globalAlpha = 1;
    g.fillStyle = i === 0 ? accent : ink; g.font = `500 124px ${mono}`;
    g.fillText(String(s.value), x, y + 140);
    g.fillStyle = muted; g.font = `500 38px ${sans}`;
    g.fillText(s.label, x, y + 200);
  });

  g.fillStyle = muted; g.font = `500 32px ${sans}`;
  g.fillText(footer, 88, H - 80);

  return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
}

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1]);
  r.onerror = reject;
  r.readAsDataURL(blob);
});

// Share the image: native share sheet on Android, Web Share if available, else a download.
// Returns 'shared' or 'saved'.
export async function shareImage(blob, filename = 'workout.png') {
  if (Capacitor.isNativePlatform()) {
    const written = await Filesystem.writeFile({ path: filename, data: await toBase64(blob), directory: Directory.Cache });
    await Share.share({ files: [written.uri], dialogTitle: 'Share' });
    return 'shared';
  }
  const file = new File([blob], filename, { type: 'image/png' });
  if (navigator.canShare && navigator.canShare({ files: [file] })) {
    await navigator.share({ files: [file] });
    return 'shared';
  }
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return 'saved';
}
