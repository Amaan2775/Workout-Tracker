import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { exportData } from '../lib/storage.js';
import { backupDue, weightGoalProgress } from '../lib/profileStats.js';
import { repeatLastWorkout, startFromStarter, startWorkout } from '../lib/startWorkout.js';
import { STARTER_ROUTINES } from '../data/starterRoutines.js';
import { ThemeToggle } from '../components/Shell.jsx';
import Icon from '../components/Icon.jsx';
import Ring from '../components/Ring.jsx';
import WeekRecap from '../components/WeekRecap.jsx';
import { PageHeader, Panel } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';
import { deloadNudge, suggestRoutine } from '../lib/suggestions.js';
import { updateSettings } from '../lib/storage.js';
import { calculateStreak, getThisWeekSessions, weekDays, restDayUsed, weekSummary, weightTrend } from '../lib/stats.js';
import { weightUnit } from '../lib/format.js';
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
  const { sessions, routines, profile, activeSession, bodyProgress, settings } = useData();
  const ui = useUI();
  const { showToast, setPage } = ui;

  const weekCount = getThisWeekSessions(sessions);
  const target = profile.weeklyTarget || 3;
  const streak = calculateStreak(sessions);
  const next = suggestRoutine(routines, sessions);
  const nudge = settings.deloadDismissed && Date.now() - settings.deloadDismissed < 14 * 86400000 ? null : deloadNudge(sessions);

  // One plain sentence of motivation
  const cur = weekSummary(sessions, 0);
  const prev = weekSummary(sessions, 1);
  const trend = weightTrend(bodyProgress);
  const wu = weightUnit(settings);
  const parts = [];
  if (cur.count > prev.count) parts.push(`${cur.count - prev.count} more ${cur.count - prev.count === 1 ? 'workout' : 'workouts'} than last week`);
  else if (prev.count && cur.count === prev.count) parts.push('Same pace as last week');
  if (trend && trend.change !== 0) parts.push(`weight ${trend.change < 0 ? 'down' : 'up'} ${Math.abs(trend.change)} ${wu} in 30 days`);
  const goalPct = weightGoalProgress(bodyProgress, profile);
  const streakNote = restDayUsed(sessions) && streak > 0 ? `Rest day used. Train today to keep your ${streak}-day streak.` : '';
  const insight = streakNote || (parts.length ? parts.join(', ').replace(/^./, c => c.toUpperCase()) + '.' : '');

  const emptyLink = (
    <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
      {sessions.length > 0 && (
        <Button color="inherit" fullWidth sx={{ color: 'text.secondary' }} onClick={() => repeatLastWorkout(ui)}>Repeat last</Button>
      )}
      <Button color="inherit" fullWidth sx={{ color: 'text.secondary' }} onClick={() => startWorkout(ui, null)}>Empty workout</Button>
    </Box>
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
      <Hero eyebrow={[next.reason ? `Up next · ${next.reason.toLowerCase()}` : 'Up next', next.lastDone ? `last done ${timeAgo(new Date(next.lastDone).toISOString())}` : null].filter(Boolean).join(' · ')}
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

      {nudge && (
        <Alert severity="info" variant="outlined" sx={{ mb: 2, borderRadius: 3, bgcolor: 'surfaceHigh', alignItems: 'center' }}
          action={<Button color="inherit" size="small" sx={{ whiteSpace: 'nowrap' }} onClick={() => updateSettings({ deloadDismissed: Date.now() })}>Got it</Button>}>
          {nudge}
        </Alert>
      )}

      <WeekRecap sessions={sessions} bodyProgress={bodyProgress} settings={settings} target={target} unit={wu} />

      {hero}

      <Panel sx={{ mt: 2 }}>
        <Typography variant="h5" component="h3" sx={{ mb: 2 }}>This week</Typography>
        <Box sx={{ display: 'flex', justifyContent: 'space-evenly', mb: 2.5 }}>
          <Ring value={(weekCount / target) * 100} center={`${weekCount}/${target}`} label="Workouts" />
          {goalPct !== null && <Ring value={goalPct} center={`${Math.round(goalPct)}%`} label={`To ${profile.targetWeight} ${wu}`} />}
        </Box>
        <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
          {weekDays(sessions).map((d, i) => (
            <Box key={i} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75 }}>
              <Box sx={{
                width: 36, height: 36, borderRadius: '50%', display: 'grid', placeItems: 'center',
                bgcolor: d.done ? 'primary.main' : 'transparent', color: 'primary.contrastText',
                border: 1, borderColor: d.done ? 'primary.main' : d.today ? 'text.primary' : 'divider', opacity: d.future ? 0.45 : 1
              }}>
                {d.done && <Icon name="check" size={20} />}
              </Box>
              <Typography variant="caption" color={d.today ? 'text.primary' : 'text.secondary'} sx={{ fontFamily: MONO, fontWeight: d.today ? 700 : 400 }}>{d.label}</Typography>
            </Box>
          ))}
        </Box>
        {insight && <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5 }}>{insight}</Typography>}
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
