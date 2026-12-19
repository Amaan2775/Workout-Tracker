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
  const cells = [
    ['Workouts', cur.count, prev.count, v => v],
    ['Time', cur.minutes, prev.minutes, v => `${v} min`],
    ['Sets', cur.sets, prev.sets, v => v]
  ];
  if (cur.volume || prev.volume) cells.push(['Volume', cur.volume, prev.volume, v => `${v.toLocaleString()} ${unit}`]);
  if (cur.effort || prev.effort) cells.push(['Effort', cur.effort, prev.effort, v => (v ? ['', 'Easy', 'Good', 'Hard'][Math.round(v)] : '-')]);

  return (
    <Box component="section" aria-label="This week vs last week" sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
      {cells.map(([label, c, p, fmt]) => (
        <Panel key={label} sx={{ p: 2, '&:last-of-type:nth-of-type(odd)': { gridColumn: '1 / -1' } }}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
            <Typography variant="caption" color="text.secondary">{label}</Typography>
            <Delta cur={c} prev={p} />
          </Box>
          <Typography noWrap sx={{ fontFamily: MONO, fontSize: 22, fontWeight: 600 }}>{fmt(c)}</Typography>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{fmt(p)} last week</Typography>
        </Panel>
      ))}
    </Box>
  );
}
