import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useState } from 'react';
import LogPast from '../components/LogPast.jsx';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { exportJson } from '../lib/backup.js';
import { backupDue, weightGoalProgress } from '../lib/profileStats.js';
import { repeatLastWorkout, startFromStarter, startWorkout } from '../lib/startWorkout.js';
import { getExerciseById } from '../data/exerciseLibrary.js';
import { STARTER_ROUTINES, MOBILITY_ROUTINES } from '../data/starterRoutines.js';
import { useProgram } from '../components/Programs.jsx';
import { ThemeToggle } from '../components/Shell.jsx';
import Icon from '../components/Icon.jsx';
import WeekRecap from '../components/WeekRecap.jsx';
import { PageHeader, Panel } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';
import { deloadNudge, suggestRoutine } from '../lib/suggestions.js';
import { updateSettings } from '../lib/storage.js';
import { calculateStreak, getThisWeekSessions, weekDays, restDayUsed, weekSummary, weightTrend } from '../lib/stats.js';
import { weightUnit } from '../lib/format.js';
import { timeAgo } from '../lib/format.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

function Hero({ title, meta, eyebrow, detail, action, children }) {
  return (
    <Panel id="today-workout-card" sx={{ mt: 1.5, p: { xs: 2.5, sm: 3 } }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, flexWrap: 'wrap' }}>
        <Typography variant="caption" color="text.secondary">{eyebrow}</Typography>
        {meta && <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{meta}</Typography>}
      </Box>
      <Typography variant="h1" component="h2" sx={{ mt: 1.5 }}>{title}</Typography>
      {detail && <Typography variant="body2" color="text.secondary" sx={{ mt: 0.75 }}>{detail}</Typography>}
      <Button variant="contained" size="large" fullWidth startIcon={<Icon name="play" />}
        sx={{ mt: 2, minHeight: 52 }} onClick={action.onClick}>{action.label}</Button>
      {children}
    </Panel>
  );
}

// Small ring for the metric cells
function MiniRing({ value }) {
  const c = 2 * Math.PI * 17;
  return (
    <svg width="44" height="44" viewBox="0 0 44 44" aria-hidden="true" style={{ transform: 'rotate(-90deg)', flexShrink: 0 }}>
      <circle cx="22" cy="22" r="17" fill="none" stroke="var(--bg-tertiary)" strokeWidth="5" />
      <circle cx="22" cy="22" r="17" fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round"
        strokeDasharray={c} strokeDashoffset={c * (1 - Math.max(0, Math.min(100, value)) / 100)} />
    </svg>
  );
}

function Cell({ label, value, note, ring }) {
  return (
    <Panel sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1, p: 2 }}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{label}</Typography>
        <Typography noWrap sx={{ fontFamily: MONO, fontSize: 24, fontWeight: 600, lineHeight: 1.2 }}>{value}</Typography>
        <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{note}</Typography>
      </Box>
      {ring !== undefined && <MiniRing value={ring} />}
    </Panel>
  );
}

const exerciseNames = (slots) => slots.slice(0, 4).map(s => (getExerciseById(s.exerciseId) || {}).name).filter(Boolean).join(', ');

export default function Today() {
  const { sessions, routines, profile, activeSession, bodyProgress, settings } = useData();
  const ui = useUI();
  const [logging, setLogging] = useState(false);
  const { showToast, setPage } = ui;

  const weekCount = getThisWeekSessions(sessions);
  const target = profile.weeklyTarget || 3;
  const streak = calculateStreak(sessions);
  const prog = useProgram();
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
  const dayKey = (d) => new Date(d).toDateString();
  const trainedToday = sessions.some(s => dayKey(s.date) === dayKey(Date.now()));
  const trainedYesterday = sessions.some(s => dayKey(s.date) === dayKey(Date.now() - 86400000));
  const restDay = !activeSession && sessions.length > 0 && (trainedToday || trainedYesterday || weekCount >= target);
  const insight = streakNote || (parts.length ? parts.join(', ').replace(/^./, c => c.toUpperCase()) + '.' : '');

  const link = { color: 'text.secondary', minHeight: 48, fontSize: 12 };
  const emptyLink = (
    <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, mt: 1.5, pt: 0.5, borderTop: 1, borderColor: 'divider' }}>
      {sessions.length > 0 && <Button color="inherit" sx={link} onClick={() => repeatLastWorkout(ui)}>Repeat last</Button>}
      <Button color="inherit" sx={link} onClick={() => startWorkout(ui, null)}>Empty workout</Button>
      <Button sx={{ ...link, color: 'primary.main' }} onClick={() => setLogging(true)}>Log past</Button>
    </Box>
  );

  let hero;
  if (activeSession) {
    const done = (activeSession.exercises || []).reduce((n, e) => n + (e.sets || []).filter(x => x.completed).length, 0);
    hero = (
      <Hero eyebrow="In progress" title={activeSession.routineName || 'Workout'} meta={`${plural(done, 'set')} done`}
        action={{ label: 'Resume workout', onClick: () => setPage('workout') }}>{emptyLink}</Hero>
    );
  } else if (prog && !prog.finished) {
    const slots = prog.routine.exercises;
    const sets = slots.reduce((n, e) => n + e.sets, 0);
    hero = (
      <Hero eyebrow={`${prog.program.name} · week ${prog.week} of ${prog.program.weeks}`}
        title={prog.routine.name} meta={`${plural(slots.length, 'exercise')} · ${plural(sets, 'set')}`} detail={exerciseNames(slots)}
        action={{ label: 'Start workout', onClick: () => startWorkout(ui, prog.routine) }}>
        {emptyLink}
      </Hero>
    );
  } else if (next) {
    const slots = next.routine.exercises || [];
    const sets = slots.reduce((n, e) => n + (e.sets || 0), 0);
    hero = (
      <Hero eyebrow={[next.reason ? `Up next · ${next.reason.toLowerCase()}` : 'Up next', next.lastDone ? `last done ${timeAgo(new Date(next.lastDone).toISOString())}` : null].filter(Boolean).join(' · ')}
        title={next.routine.name} meta={`${plural(slots.length, 'exercise')} · ${plural(sets, 'set')}`} detail={exerciseNames(slots)}
        action={{ label: 'Start workout', onClick: () => startWorkout(ui, next.routine) }}>
        {emptyLink}
      </Hero>
    );
  } else {
    hero = (
      <Hero eyebrow="Welcome" title="Pick a routine to start" meta="Choose a ready-made one or log your own."
        action={{ label: 'Start empty workout', onClick: () => startWorkout(ui, null) }}>{emptyLink}</Hero>
    );
  }

  return (
    <Box id="page-today">
      <PageHeader title="Today"
        eyebrow={new Date().toLocaleDateString(undefined, { weekday: 'short', day: 'numeric', month: 'short' })}>
        {streak > 0 && <Chip icon={<Icon name="flame" />} label={`${streak}d`} aria-label={`${streak}-day streak`} variant="outlined" sx={{ fontFamily: MONO, height: 40 }} />}
        <ThemeToggle id="theme-toggle-btn" />
      </PageHeader>

      {backupDue(profile, sessions) && (
        <Alert severity="info" variant="outlined" sx={{ mb: 2, borderRadius: 3, bgcolor: 'surfaceHigh' }}
          action={<Button color="inherit" size="small" sx={{ whiteSpace: 'nowrap' }} onClick={() => exportJson().then(() => showToast('Backup ready', 'success'), () => {})}>Back up</Button>}>
          Your data lives only on this device. Download a backup.
        </Alert>
      )}

      {nudge && (
        <Alert severity="info" variant="outlined" sx={{ mb: 2, borderRadius: 3, bgcolor: 'surfaceHigh', alignItems: 'center' }}
          action={<Button color="inherit" size="small" sx={{ whiteSpace: 'nowrap' }} onClick={() => updateSettings({ deloadDismissed: Date.now() })}>Got it</Button>}>
          {nudge}
        </Alert>
      )}

      <Box component="section" aria-label="This week" sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
        <Cell label="Workouts" value={`${weekCount}/${target}`} note={weekCount >= target ? 'Target met' : `${target - weekCount} left`} ring={(weekCount / target) * 100} />
        {goalPct !== null
          ? <Cell label="Weight goal" value={`${Math.round(goalPct)}%`} note={`to ${profile.targetWeight} ${wu}`} ring={goalPct} />
          : <Cell label="Sets" value={cur.sets} note={`${prev.sets} last week`} />}
        <Panel sx={{ gridColumn: '1 / -1', p: 2 }}>
          <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', textAlign: 'center' }}>
            {weekDays(sessions).map((d, i) => (
              <Box key={i} aria-label={`${d.label}${d.done ? ', trained' : ''}${d.today ? ', today' : ''}`} sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.75, opacity: d.future ? 0.5 : 1 }}>
                <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: d.done ? 'primary.main' : d.today ? 'primaryContainer.main' : 'surfaceHigh', border: d.today ? 2 : 0, borderColor: 'primary.main' }} />
                <Typography variant="caption" color={d.today ? 'primary.main' : 'text.secondary'} sx={{ fontFamily: MONO }}>{d.label}</Typography>
              </Box>
            ))}
          </Box>
          {insight && <Typography variant="body2" color="text.secondary" sx={{ mt: 1.5, pt: 1.5, borderTop: 1, borderColor: 'divider' }}>{insight}</Typography>}
        </Panel>
      </Box>

      {hero}
      <LogPast open={logging} onClose={() => setLogging(false)} />

      <Box sx={{ mt: 1.5 }}><WeekRecap sessions={sessions} bodyProgress={bodyProgress} settings={settings} target={target} unit={wu} /></Box>

      {restDay && (
        <Panel id="rest-day-card" sx={{ mt: 2 }}>
          <Typography variant="h5" component="h3">{trainedToday ? 'Cool down' : 'Rest day'}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, mb: 1.5 }}>
            {trainedToday ? 'A short stretch helps you recover.' : 'Keep moving with a gentle stretch.'}
          </Typography>
          <Box sx={{ display: 'grid', gap: 1 }}>
            {MOBILITY_ROUTINES.map(r => (
              <Box key={r.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography sx={{ fontWeight: 600 }}>{r.name}</Typography>
                  <Typography variant="body2" color="text.secondary">{r.minutes} min</Typography>
                </Box>
                <Button variant="outlined" size="small" onClick={() => startFromStarter(ui, r)}>Start</Button>
              </Box>
            ))}
          </Box>
        </Panel>
      )}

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
