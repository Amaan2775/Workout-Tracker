import { Chart, registerables } from 'chart.js';

Chart.register(...registerables);

function cssVar(name) {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim();
}

export function alpha(color, a) {
  const hex = color.replace('#', '');
  if (hex.length !== 6) return color;
  const n = parseInt(hex, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
}

// Read the active theme's chart colors. One accent per chart, ink for the neutral series.
export function getChartColors() {
  return {
    accent: cssVar('--chart-accent'),
    ink: cssVar('--chart-ink'),
    surface: cssVar('--chart-surface'),
    grid: cssVar('--chart-grid'),
    text: cssVar('--chart-text'),
    tipBg: cssVar('--chart-tip-bg'),
    tipText: cssVar('--chart-tip-text')
  };
}

export function applyChartDefaults(c = getChartColors()) {
  Chart.defaults.color = c.text;
  Chart.defaults.font.family = "'Geist Mono Variable', ui-monospace, monospace";
  Chart.defaults.font.size = 11;
  const tip = Chart.defaults.plugins.tooltip;
  tip.backgroundColor = c.tipBg;
  tip.titleColor = c.tipText;
  tip.bodyColor = c.tipText;
  tip.borderColor = c.grid;
  tip.borderWidth = 1;
  tip.padding = 12;
  tip.cornerRadius = 8;
}

export { Chart };
