import { useMemo } from 'react';
import Box from '@mui/material/Box';
import Tooltip from '@mui/material/Tooltip';
import Typography from '@mui/material/Typography';
import { formatDate } from '../lib/format.js';

export default function Heatmap({ sessions }) {
  const cells = useMemo(() => {
    const dayTimes = sessions.map(s => { const d = new Date(s.date); d.setHours(0, 0, 0, 0); return d.getTime(); });
    const weeks = 12;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - weeks * 7 + today.getDay() + 1);
    const out = [];
    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const future = date > today;
        let level = 0;
        let title = date.toDateString();
        if (!future) {
          const t = date.getTime();
          const count = dayTimes.filter(x => x === t).length;
          if (count > 0) {
            level = count > 3 ? 4 : count;
            const names = sessions.filter(s => { const sd = new Date(s.date); sd.setHours(0, 0, 0, 0); return sd.getTime() === t; })
              .map(s => s.routineName).join(', ');
            title = `${formatDate(date.toISOString())} — ${names}`;
          }
        }
        out.push({ key: `${w}-${d}`, level, title, future });
      }
    }
    return out;
  }, [sessions]);

  const color = (l) => (l === 0 ? 'action.hover' : `color-mix(in srgb, var(--accent) ${l * 25}%, var(--bg-tertiary))`);

  return (
    <>
      <Box sx={{ display: 'grid', gridAutoFlow: 'column', gridTemplateRows: 'repeat(7, 1fr)', gap: '4px', overflowX: 'auto', pb: 0.5 }}>
        {cells.map(c => (
          <Tooltip key={c.key} title={c.future ? '' : c.title} arrow disableInteractive>
            <Box sx={{ width: { xs: 12, sm: 14 }, height: { xs: 12, sm: 14 }, borderRadius: '4px', bgcolor: color(c.level), opacity: c.future ? 0.25 : 1 }} />
          </Tooltip>
        ))}
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 1.5 }}>
        <Typography variant="caption" color="text.secondary">Less</Typography>
        {[0, 1, 2, 3, 4].map(l => <Box key={l} sx={{ width: 12, height: 12, borderRadius: '3px', bgcolor: color(l) }} />)}
        <Typography variant="caption" color="text.secondary">More</Typography>
      </Box>
    </>
  );
}
