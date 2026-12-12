import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { exportData } from '../lib/storage.js';
import { backupDue } from '../lib/profileStats.js';
import { startFromStarter, startWorkout } from '../lib/startWorkout.js';
import { STARTER_ROUTINES } from '../data/starterRoutines.js';
import { ThemeToggle } from '../components/Shell.jsx';
import Icon from '../components/Icon.jsx';
import { PageHeader, Panel } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';
import { calculateStreak, getThisWeekSessions, pickNextRoutine } from '../lib/stats.js';
import { timeAgo } from '../lib/format.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function Hero({ title, meta, eyebrow, action, children }) {
  return (
    <Panel id="today-workout-card" sx={{ bgcolor: 'surfaceHigh', p: { xs: 2.5, sm: 3 } }}>
      {eyebrow && <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{eyebrow}</Typography>}
      <Typography variant="h2" component="h2" sx={{ mt: 0.5 }}>{title}</Typography>
      {meta && <Typography color="text.secondary" sx={{ mt: 0.5 }}>{meta}</Typography>}
      <Button variant="contained" size="large" fullWidth startIcon={<Icon name="play" />}
        sx={{ mt: 2.5, minHeight: 56, fontSize: 17 }} onClick={action.onClick}>{action.label}</Button>
      {children}
    </Panel>
  );
}

export default function Today() {
  const { sessions, routines, profile, activeSession } = useData();
  const ui = useUI();
  const { showToast, setPage } = ui;

  const weekCount = getThisWeekSessions(sessions);
  const target = profile.weeklyTarget || 3;
  const streak = calculateStreak(sessions);
  const next = pickNextRoutine(routines, sessions);

  const emptyLink = (
    <Button color="inherit" fullWidth sx={{ mt: 1, color: 'text.secondary' }} onClick={() => startWorkout(ui, null)}>
      Start empty workout
    </Button>
  );

  let hero;
  if (activeSession) {
    const done = (activeSession.exercises || []).reduce((n, e) => n + (e.sets || []).filter(x => x.completed).length, 0);
    hero = (
      <Hero eyebrow="In progress" title={activeSession.routineName || 'Workout'} meta={`${plural(done, 'set')} done`}
        action={{ label: 'Resume workout', onClick: () => setPage('workout') }} />
    );
  } else if (next) {
    const slots = next.routine.exercises || [];
    const sets = slots.reduce((n, e) => n + (e.sets || 0), 0);
    hero = (
      <Hero eyebrow={next.lastDone ? `Up next · last done ${timeAgo(new Date(next.lastDone).toISOString())}` : 'Up next'}
        title={next.routine.name} meta={`${plural(slots.length, 'exercise')} · ${plural(sets, 'set')}`}
        action={{ label: 'Start workout', onClick: () => startWorkout(ui, next.routine) }}>
        {emptyLink}
      </Hero>
    );
  } else {
    hero = (
      <Hero eyebrow="Welcome" title="Pick a routine to start" meta="Choose a ready-made one or log your own."
        action={{ label: 'Start empty workout', onClick: () => startWorkout(ui, null) }} />
    );
  }

  return (
    <Box id="page-today">
      <PageHeader title="Today"
        subtitle={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}>
        {streak > 0 && <Chip icon={<Icon name="flame" />} label={`${streak}-day streak`} color="primary" variant="outlined" sx={{ fontFamily: MONO }} />}
        <ThemeToggle id="theme-toggle-btn" />
      </PageHeader>

      {backupDue(profile, sessions) && (
        <Alert severity="info" variant="outlined" sx={{ mb: 2, borderRadius: 3, bgcolor: 'surfaceHigh' }}
          action={<Button color="inherit" size="small" sx={{ whiteSpace: 'nowrap' }} onClick={() => { exportData(); showToast('Backup downloaded', 'success'); }}>Back up</Button>}>
          Your data lives only on this device. Download a backup.
        </Alert>
      )}

      {hero}

      <Panel sx={{ mt: 2 }}>
        <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 1 }}>
          <Typography variant="h5" component="h3">This week</Typography>
          <Typography sx={{ fontFamily: MONO }}>{weekCount} of {target}</Typography>
        </Box>
        <LinearProgress variant="determinate" value={Math.min(100, (weekCount / target) * 100)} sx={{ height: 8, borderRadius: 4 }} />
      </Panel>

      {!next && !activeSession && (
        <Box sx={{ mt: 3 }}>
          <Typography variant="h4" component="h2" sx={{ mb: 1.5 }}>Ready-made routines</Typography>
          <Box sx={{ display: 'grid', gap: 1.5 }}>
            {STARTER_ROUTINES.map(r => (
              <Panel key={r.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{r.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{r.blurb} · {r.minutes} min</Typography>
                </Box>
                <Button variant="outlined" onClick={() => startFromStarter(ui, r)}>Start</Button>
              </Panel>
            ))}
          </Box>
          <Button fullWidth color="inherit" sx={{ mt: 1.5, color: 'text.secondary' }} onClick={() => setPage('routines')}>Build my own routine</Button>
        </Box>
      )}
    </Box>
  );
}
