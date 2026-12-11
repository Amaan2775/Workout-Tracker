import { alpha } from './chartTheme.js';
import { MUSCLE_GROUPS, bandLabel } from '../data/exerciseLibrary.js';
import { formatDateShort } from './format.js';
import { filterDataByRange, getMuscleGroupDistribution, getPRHistory, sessionsPerWeek } from './stats.js';

const base = { responsive: true, maintainAspectRatio: false };

export function strengthConfig(c, sessions, exerciseId, range, metric, unit, tracking = 'weight') {
  const history = filterDataByRange(getPRHistory(sessions, exerciseId), 'date', range);
  if (!exerciseId || history.length === 0) return null;

  const labels = {
    weight: tracking === 'band' ? 'Band level' : 'Max weight', volume: 'Total volume', reps: 'Max reps',
    sets: 'Sets', duration: 'Best seconds'
  };
  const points = history.map(h => h[metric] ?? 0);

  return {
    type: 'line',
    data: {
      labels: history.map(h => formatDateShort(h.date)),
      datasets: [{
        label: labels[metric] || 'Value',
        data: points,
        borderColor: c.accent,
        backgroundColor: alpha(c.accent, 0.1),
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointBackgroundColor: history.map(h => (h.isPR ? c.accent : c.surface)),
        pointRadius: history.map(h => (h.isPR ? 5 : 3)),
        pointBorderWidth: 2,
        pointBorderColor: c.accent
      }]
    },
    options: {
      ...base,
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { label: (ctx) => {
          if (metric === 'weight' && tracking === 'band') return bandLabel(ctx.raw);
          if (metric === 'duration') return `${ctx.raw}s`;
          return `${ctx.raw}${metric === 'weight' || metric === 'volume' ? ' ' + unit : ''}`;
        } } }
      },
      scales: {
        x: { grid: { color: c.grid } },
        y: {
          grid: { color: c.grid }, beginAtZero: false,
          ...(metric === 'weight' && tracking === 'band' ? { min: 0, max: 6, ticks: { stepSize: 1, callback: (v) => (v >= 1 && v <= 5 ? bandLabel(v) : '') } } : {})
        }
      }
    }
  };
}

export function consistencyConfig(c, sessions) {
  const weeks = sessionsPerWeek(filterDataByRange(sessions, 'date', '3M'));
  return {
    type: 'bar',
    data: {
      labels: Object.keys(weeks),
      datasets: [{
        label: 'Sessions',
        data: Object.values(weeks),
        backgroundColor: alpha(c.ink, 0.45),
        hoverBackgroundColor: c.accent,
        borderRadius: 3
      }]
    },
    options: {
      ...base,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: c.grid }, beginAtZero: true, ticks: { stepSize: 1 } }
      }
    }
  };
}

export function durationConfig(c, sessions) {
  const filtered = filterDataByRange(sessions, 'date', '3M');
  if (filtered.length === 0) return null;
  return {
    type: 'line',
    data: {
      labels: filtered.map(s => formatDateShort(s.date)),
      datasets: [{
        label: 'Duration (min)',
        data: filtered.map(s => Math.round((s.duration || 0) / 60)),
        borderColor: c.ink,
        backgroundColor: alpha(c.ink, 0.08),
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointRadius: 3,
        pointBackgroundColor: c.ink
      }]
    },
    options: {
      ...base,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } },
        y: { grid: { color: c.grid }, beginAtZero: true }
      }
    }
  };
}

export function radarConfig(c, sessions, range) {
  const counts = getMuscleGroupDistribution(filterDataByRange(sessions, 'date', range));
  return {
    type: 'radar',
    data: {
      labels: MUSCLE_GROUPS,
      datasets: [{
        label: 'Exercises completed',
        data: MUSCLE_GROUPS.map(g => counts[g] || 0),
        backgroundColor: alpha(c.accent, 0.15),
        borderColor: c.accent,
        borderWidth: 2,
        pointBackgroundColor: c.accent,
        pointBorderColor: c.surface,
        pointHoverBackgroundColor: c.surface,
        pointHoverBorderColor: c.accent
      }]
    },
    options: {
      ...base,
      scales: {
        r: {
          angleLines: { color: c.grid },
          grid: { color: c.grid },
          pointLabels: { color: c.text, font: { family: "'Geist Variable', system-ui, sans-serif", size: 12 } },
          ticks: { display: false, beginAtZero: true }
        }
      },
      plugins: { legend: { display: false } }
    }
  };
}

export function miniRadarConfig(c, sessions) {
  const counts = getMuscleGroupDistribution(filterDataByRange(sessions, 'date', '1W'));
  return {
    type: 'radar',
    data: {
      labels: MUSCLE_GROUPS,
      datasets: [{
        data: MUSCLE_GROUPS.map(g => counts[g] || 0),
        backgroundColor: alpha(c.ink, 0.25),
        borderColor: c.ink,
        borderWidth: 1,
        pointRadius: 0
      }]
    },
    options: {
      ...base,
      scales: {
        r: {
          angleLines: { display: false },
          grid: { color: c.grid },
          pointLabels: { color: c.text, font: { size: 9 } },
          ticks: { display: false, beginAtZero: true }
        }
      },
      plugins: { legend: { display: false }, tooltip: { enabled: false } }
    }
  };
}

export function bodyWeightConfig(c, entries, unit) {
  if (entries.length === 0) return null;
  return {
    type: 'line',
    data: {
      labels: entries.map(p => formatDateShort(p.date)),
      datasets: [{
        label: `Weight (${unit})`,
        data: entries.map(p => p.weight),
        borderColor: c.ink,
        backgroundColor: alpha(c.ink, 0.08),
        borderWidth: 2,
        tension: 0.3,
        fill: true,
        pointRadius: 4,
        pointBackgroundColor: c.ink
      }]
    },
    options: {
      ...base,
      plugins: { legend: { display: false } },
      scales: {
        x: { grid: { display: false } },
        y: { grid: { color: c.grid }, beginAtZero: false }
      }
    }
  };
}
