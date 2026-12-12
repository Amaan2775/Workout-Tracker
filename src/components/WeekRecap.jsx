import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { Panel } from './ui.jsx';
import ShareButton from './ShareButton.jsx';
import { MONO } from '../theme/theme.js';
import { updateSettings } from '../lib/storage.js';
import { recapWeeksAgo, weekKey, weekSummary, weightTrend } from '../lib/stats.js';

function Figure({ label, value }) {
  return (
    <Box>
      <Typography sx={{ fontFamily: MONO, fontSize: 28, fontWeight: 500, lineHeight: 1.1 }}>{value}</Typography>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
    </Box>
  );
}

// Shown on Sunday (this week) and Monday (the week that just ended) until dismissed
export default function WeekRecap({ sessions, bodyProgress, settings, target, unit }) {
  const ago = recapWeeksAgo();
  if (ago === null) return null;
  const key = weekKey(ago);
  if (settings.lastRecapWeek === key) return null;
  const week = weekSummary(sessions, ago);
  if (week.count === 0) return null;
  const before = weekSummary(sessions, ago + 1);
  const trend = weightTrend(bodyProgress, 7);

  const diff = week.count - before.count;
  const headline = week.count >= target ? 'Weekly target reached'
    : diff > 0 ? `${diff} more ${diff === 1 ? 'workout' : 'workouts'} than the week before`
    : 'Your week in numbers';

  return (
    <Panel id="week-recap" sx={{ mb: 2, bgcolor: 'surfaceHigh', borderColor: 'primary.main', p: { xs: 2.5, sm: 3 } }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{ago === 0 ? 'Week recap' : 'Last week recap'}</Typography>
      <Typography variant="h3" component="h2" sx={{ mt: 0.5, mb: 2 }}>{headline}</Typography>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 2 }}>
        <Figure label={`of ${target} workouts`} value={week.count} />
        <Figure label="minutes" value={week.minutes} />
        <Figure label="sets" value={week.sets} />
        {week.volume > 0 && <Figure label={`${unit} lifted`} value={week.volume.toLocaleString()} />}
        <Figure label={week.prs === 1 ? 'record' : 'records'} value={week.prs} />
        {trend && trend.change !== 0 && <Figure label={`${unit} this week`} value={`${trend.change > 0 ? '+' : ''}${trend.change}`} />}
      </Box>
      <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
        <ShareButton variant="contained" sx={{ flex: 1 }} filename="week.png" buildCard={() => ({
          kicker: ago === 0 ? 'My week' : 'My last week', title: headline,
          stats: [
            { value: `${week.count}/${target}`, label: 'workouts' }, { value: week.minutes, label: 'minutes' },
            week.volume > 0 ? { value: week.volume.toLocaleString(), label: `${unit} lifted` } : { value: week.sets, label: 'sets' },
            { value: week.prs, label: week.prs === 1 ? 'record' : 'records' }
          ]
        })} />
        <Button color="inherit" sx={{ flex: 1, color: 'text.secondary' }} onClick={() => updateSettings({ lastRecapWeek: key })}>Got it</Button>
      </Box>
    </Panel>
  );
}
