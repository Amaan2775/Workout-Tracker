import { useMemo } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import Tooltip from '@mui/material/Tooltip';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { exportData } from '../lib/storage.js';
import { backupDue } from '../lib/profileStats.js';
import { getExerciseById } from '../data/exerciseLibrary.js';
import { ThemeToggle } from '../components/Shell.jsx';
import Icon from '../components/Icon.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import { PageHeader, Panel } from '../components/ui.jsx';
import { miniRadarConfig } from '../lib/chartConfigs.js';
import { formatDate, formatDuration, timeAgo } from '../lib/format.js';
import { MONO } from '../theme/theme.js';
import {
  calculateStreak, getLastWeekSessions, getPRsLastMonth, getPRsThisMonth, getRecentSessions,
  getThisWeekSessions, pickNextRoutine, weekOfYear
} from '../lib/stats.js';

const delta = (cur, prev, label) => `${cur - prev > 0 ? '+' : ''}${cur - prev} vs ${label}`;
const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function UpNext({ routines, sessions }) {
  const { setPage } = useUI();
  const next = pickNextRoutine(routines, sessions);

  let title = 'No routine yet';
  let eyebrow = 'Today';
  let meta = 'Create a routine to plan your sessions.';
  let groups = {};

  if (next) {
    const slots = next.routine.exercises || [];
    const totalSets = slots.reduce((sum, e) => sum + (e.sets || 0), 0);
    slots.forEach(e => {
      const ex = getExerciseById(e.exerciseId);
      if (ex) groups[ex.muscleGroup] = (groups[ex.muscleGroup] || 0) + (e.sets || 1);
    });
    title = next.routine.name;
    eyebrow = next.lastDone ? `Up next · last done ${timeAgo(new Date(next.lastDone).toISOString())}` : 'Up next';
    meta = `${plural(slots.length, 'exercise')} · ${plural(totalSets, 'set')}`;
  }
  const total = Object.values(groups).reduce((a, b) => a + b, 0);

  return (
    <Panel id="today-workout-card" sx={{ mb: 2, bgcolor: 'surfaceHigh', p: { xs: 2.5, sm: 3 } }}>
      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{eyebrow}</Typography>
      <Typography variant="h2" component="h3" sx={{ mt: 0.5 }}>{title}</Typography>
      <Typography color="text.secondary" sx={{ mt: 0.5 }}>{meta}</Typography>
      {total > 0 && (
        <Box sx={{ display: 'flex', height: 8, borderRadius: 4, overflow: 'hidden', mt: 2, gap: '2px' }}>
          {Object.entries(groups).map(([g, n]) => (
            <Box key={g} title={g} sx={{ width: `${(n / total) * 100}%`, bgcolor: `var(--m-${g.toLowerCase()})` }} />
          ))}
        </Box>
      )}
      <Button variant="contained" size="large" fullWidth startIcon={<Icon name="play" />} sx={{ mt: 2.5 }} onClick={() => setPage('workouts')}>
        Start workout
      </Button>
    </Panel>
  );
}

function Stat({ label, value, note, up }) {
  return (
    <Panel sx={{ height: '100%' }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontFamily: MONO, fontSize: 34, fontWeight: 500, lineHeight: 1.2, mt: 0.5 }}>{value}</Typography>
      {note && <Typography variant="caption" sx={{ fontFamily: MONO, color: up ? 'success.main' : 'text.secondary' }}>{note}</Typography>}
    </Panel>
  );
}

function Heatmap({ sessions }) {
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

export default function Dashboard() {
  const { sessions, routines, profile } = useData();
  const { showToast } = useUI();
  const now = new Date();
  const thisWeek = getThisWeekSessions(sessions);
  const lastWeek = getLastWeekSessions(sessions);
  const prsMonth = getPRsThisMonth(sessions);
  const prsLast = getPRsLastMonth(sessions);
  const streak = calculateStreak(sessions);
  const recent = getRecentSessions(sessions, 5);

  return (
    <Box id="page-dashboard">
      <PageHeader title="Dashboard"
        subtitle={`${now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · Week ${weekOfYear(now)}`}>
        {streak > 0 && (
          <Chip icon={<Icon name="flame" />} label={`${streak}-day streak`} color="primary" variant="outlined"
            sx={{ display: { xs: 'none', sm: 'inline-flex' }, fontFamily: MONO }} />
        )}
        <ThemeToggle id="theme-toggle-btn" />
      </PageHeader>

      {backupDue(profile, sessions) && (
        <Alert severity="info" variant="outlined" sx={{ mb: 2, borderRadius: 3, bgcolor: "surfaceHigh" }}
          action={<Button color="inherit" size="small" onClick={() => { exportData(); showToast('Backup downloaded', 'success'); }}>Back up</Button>}>
          Your data lives only in this browser. Download a backup.
        </Alert>
      )}

      <UpNext routines={routines} sessions={sessions} />

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="Total workouts" value={sessions.length} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="This week" value={thisWeek} note={delta(thisWeek, lastWeek, 'last week')} up={thisWeek > lastWeek} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="Current streak" value={streak} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="PRs this month" value={prsMonth} note={delta(prsMonth, prsLast, 'last month')} up={prsMonth > prsLast} /></Grid>
      </Grid>

      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid size={{ xs: 12, md: 6 }}><Panel title="Consistency" sx={{ height: '100%' }}><Heatmap sessions={sessions} /></Panel></Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Panel title="Muscle focus this week" sx={{ height: '100%' }}>
            <ChartCanvas height={220} build={(c) => miniRadarConfig(c, sessions)} deps={[sessions]} />
          </Panel>
        </Grid>
      </Grid>

      <Panel title="Recent activity">
        {recent.length === 0 && <Typography color="text.secondary" variant="body2">No activity yet. Completed workouts appear here.</Typography>}
        {recent.map((s, i) => (
          <Box key={s.id}>
            {i > 0 && <Divider />}
            <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '4px 12px', py: 1.5 }}>
              <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO, minWidth: 72 }}>{timeAgo(s.date)}</Typography>
              <Typography sx={{ fontWeight: 600, flex: '1 1 120px' }}>{s.routineName || 'Custom workout'}</Typography>
              <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>
                {formatDuration(s.duration || 0)} · {plural(s.exercises.length, 'exercise')}
                {s.prs && s.prs.length > 0 && <Box component="span" sx={{ color: 'primary.main', ml: 1 }}>{plural(s.prs.length, 'PR')}</Box>}
              </Typography>
            </Box>
          </Box>
        ))}
      </Panel>
    </Box>
  );
}
