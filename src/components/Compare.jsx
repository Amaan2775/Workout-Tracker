import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Icon from './Icon.jsx';
import { Panel } from './ui.jsx';
import { MONO } from '../theme/theme.js';
import { weekSummary } from '../lib/stats.js';

function Delta({ cur, prev }) {
  if (!prev && !cur) return <Typography variant="caption" color="text.secondary">-</Typography>;
  const diff = cur - prev;
  if (diff === 0) return <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>same</Typography>;
  const up = diff > 0;
  const pct = prev ? ` ${Math.abs(Math.round((diff / prev) * 100))}%` : '';
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', color: up ? 'success.main' : 'text.secondary' }}>
      <Icon name={up ? 'chevron-up' : 'chevron-down'} size={20} />
      <Typography variant="caption" sx={{ fontFamily: MONO, fontWeight: 600 }}>{pct || ` ${Math.abs(diff)}`}</Typography>
    </Box>
  );
}

// This week next to last week, one row per measure
export default function Compare({ sessions, unit }) {
  const cur = weekSummary(sessions, 0);
  const prev = weekSummary(sessions, 1);
  const rows = [
    ['Workouts', cur.count, prev.count, v => v],
    ['Time', cur.minutes, prev.minutes, v => `${v} min`],
    ['Sets', cur.sets, prev.sets, v => v]
  ];
  if (cur.effort || prev.effort) rows.push(['Effort', cur.effort, prev.effort, v => (v ? ['', 'Easy', 'Good', 'Hard'][Math.round(v)] : '-')]);
  if (cur.volume || prev.volume) rows.push([`Volume`, cur.volume, prev.volume, v => `${v.toLocaleString()} ${unit}`]);

  return (
    <Panel title="This week vs last week">
      {rows.map(([label, c, p, fmt], i) => (
        <Box key={label} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.1, borderTop: i ? 1 : 0, borderColor: 'divider' }}>
          <Typography color="text.secondary" sx={{ flex: 1 }}>{label}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{fmt(p)}</Typography>
          <Typography sx={{ fontFamily: MONO, fontWeight: 600, minWidth: 80, textAlign: 'right' }}>{fmt(c)}</Typography>
          <Box sx={{ minWidth: 56, display: 'flex', justifyContent: 'flex-end' }}><Delta cur={c} prev={p} /></Box>
        </Box>
      ))}
    </Panel>
  );
}
