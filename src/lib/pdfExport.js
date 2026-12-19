import { shareFile } from './files.js';
import { getSessions, getSettings } from './storage.js';
import { calculateStreak, calculateLongestStreak, getPRData } from './stats.js';
import { formatDuration, formatDateShort, weightUnit } from './format.js';

// jsPDF + html2canvas are large, so they load only when a report is requested
export async function exportPDF() {
  const [{ jsPDF }, { default: html2canvas }] = await Promise.all([import('jspdf'), import('html2canvas')]);

  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const margin = 15;
  const pageWidth = doc.internal.pageSize.width;
  const pageHeight = doc.internal.pageSize.height;

  const bg = '#4A1824', accent = '#D4FF1A', white = '#FFFFFF', gray = '#A1A1AA';
  const sessions = getSessions();
  const paint = () => { doc.setFillColor(bg); doc.rect(0, 0, pageWidth, pageHeight, 'F'); };

  paint();
  doc.setTextColor(accent);
  doc.setFontSize(28);
  doc.setFont('helvetica', 'bold');
  doc.text('WORKOUT PROGRESS REPORT', pageWidth / 2, 50, { align: 'center' });

  doc.setTextColor(white);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'normal');
  const now = new Date();
  doc.text(`Generated on: ${now.toLocaleDateString()}`, pageWidth / 2, 65, { align: 'center' });

  const totalSeconds = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  doc.setFontSize(16);
  doc.text(`Total Workouts: ${sessions.length}`, pageWidth / 2, 100, { align: 'center' });
  doc.text(`Current Streak: ${calculateStreak(sessions)} days`, pageWidth / 2, 115, { align: 'center' });
  doc.text(`Longest Streak: ${calculateLongestStreak(sessions)} days`, pageWidth / 2, 130, { align: 'center' });
  doc.text(`Total Training Time: ${formatDuration(totalSeconds)}`, pageWidth / 2, 145, { align: 'center' });

  const prs = getPRData(sessions);
  if (prs.length > 0) {
    doc.addPage(); paint();
    doc.setTextColor(accent);
    doc.setFontSize(22);
    doc.setFont('helvetica', 'bold');
    doc.text('Personal Records', margin, 30);
    doc.setFontSize(12);
    let y = 50;
    const unit = weightUnit(getSettings());
    prs.forEach(pr => {
      if (y > 270) { doc.addPage(); paint(); y = 30; }
      doc.setTextColor(white);
      doc.setFont('helvetica', 'bold');
      doc.text(pr.name, margin, y);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(gray);
      doc.text(`Best: ${pr.bestWeight}${unit} for ${pr.bestReps} reps`, margin + 80, y);
      doc.text(`Date: ${formatDateShort(pr.date)}`, margin + 140, y);
      y += 15;
    });
  }

  // Snapshot of the Progress page, when it is the visible page
  const progress = document.getElementById('page-progress');
  if (progress) {
    try {
      const canvas = await html2canvas(progress, {
        backgroundColor: bg,
        scale: 1.5,
        ignoreElements: (el) => el.tagName === 'BUTTON' || el.classList.contains('page-header')
      });
      const img = canvas.toDataURL('image/jpeg', 0.9);
      doc.addPage();
      const props = doc.getImageProperties(img);
      const w = pageWidth - margin * 2;
      doc.addImage(img, 'JPEG', margin, margin, w, (props.height * w) / props.width);
    } catch (e) {
      console.error('Failed to capture charts:', e);
    }
  }

  await shareFile(doc.output('blob'), `workout-report-${now.toISOString().split('T')[0]}.pdf`, 'application/pdf');
}
