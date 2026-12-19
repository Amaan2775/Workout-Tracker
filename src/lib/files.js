import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

const toBase64 = (blob) => new Promise((resolve, reject) => {
  const r = new FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1]);
  r.onerror = reject;
  r.readAsDataURL(blob);
});

// Hand a file to the user: Android share sheet, Web Share if available, else a download.
// Returns 'shared' or 'saved'.
export async function shareFile(blob, filename, mime = blob.type) {
  if (Capacitor.isNativePlatform()) {
    const written = await Filesystem.writeFile({ path: filename, data: await toBase64(blob), directory: Directory.Cache });
    await Share.share({ files: [written.uri], dialogTitle: filename });
    return 'shared';
  }
  const file = new File([blob], filename, { type: mime });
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

const FOLDER = 'WorkoutTracker';

// Android only: write a backup into Documents/WorkoutTracker and keep the newest `keep` files.
export async function saveBackupToDocuments(text, filename, keep = 5) {
  const perm = await Filesystem.checkPermissions();
  if (perm.publicStorage !== 'granted') await Filesystem.requestPermissions();
  await Filesystem.writeFile({ path: `${FOLDER}/${filename}`, data: text, directory: Directory.Documents, encoding: Encoding.UTF8, recursive: true });
  try {
    const { files } = await Filesystem.readdir({ path: FOLDER, directory: Directory.Documents });
    const mine = files.map(f => f.name).filter(n => /^workout-tracker-backup-.*\.json$/.test(n)).sort();
    for (const name of mine.slice(0, Math.max(0, mine.length - keep))) {
      await Filesystem.deleteFile({ path: `${FOLDER}/${name}`, directory: Directory.Documents });
    }
  } catch { /* pruning is best effort */ }
  return `Documents/${FOLDER}/${filename}`;
}
