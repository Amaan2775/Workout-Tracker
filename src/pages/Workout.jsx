import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { BAND_LEVELS, bandLabel } from '../data/exerciseLibrary.js';
import { clearActiveSession, getSessions, getSettings, saveSession } from '../lib/storage.js';
import { addExerciseToSession, updateActiveSession } from '../lib/session.js';
import { BADGES, earnedBadgeIds } from '../lib/badges.js';
import { calculateStreak, isPersonalRecord } from '../lib/stats.js';
import { formatDuration, formatTimerDisplay, weightUnit } from '../lib/format.js';
import { fireConfetti } from '../lib/feedback.js';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import ShareButton from '../components/ShareButton.jsx';
import { MuscleDot } from '../components/Muscle.jsx';
import { ExercisePicker } from '../components/Pickers.jsx';
import { Empty, Panel } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';

const trackingOf = (ex) => ex.tracking || (ex.timeBased ? 'time' : 'weight');

function prevLabel(prev, tracking, unit) {
  if (!prev) return '';
  if (tracking === 'time') return `${prev.duration}s`;
  if (tracking === 'band') return `${prev.reps} reps, ${bandLabel(prev.weight)}`;
  if (tracking === 'reps') return prev.weight ? `${prev.reps} reps +${prev.weight}${unit}` : `${prev.reps} reps`;
  return `${prev.reps} reps at ${prev.weight}${unit}`;
}

function ElapsedTimer({ startedAt }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return <Typography sx={{ fontFamily: MONO, fontSize: 16, color: 'text.secondary' }}>{formatTimerDisplay(Math.max(0, Math.floor((now - startedAt) / 1000)))}</Typography>;
}

// Minus / value / plus control. Thumb-sized buttons, value is typeable.
function Stepper({ label, value, step = 1, min = 0, max = 999, onChange }) {
  const set = (v) => onChange(Math.min(max, Math.max(min, Math.round(v * 100) / 100)));
  const btn = { width: 36, height: 44, borderRadius: 2, color: 'text.secondary' };
  return (
    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
      <IconButton aria-label={`Less ${label}`} sx={btn} onClick={() => set((value || 0) - step)}><Icon name="minus" size={18} /></IconButton>
      <TextField type="number" variant="standard" value={value ?? ''} onChange={e => set(parseFloat(e.target.value) || 0)}
        slotProps={{
          htmlInput: { min, max, step, inputMode: 'decimal', 'aria-label': label, style: { textAlign: 'center', fontFamily: MONO, fontSize: 18, fontWeight: 600, padding: '8px 0' } },
          input: { disableUnderline: true }
        }}
        sx={{ flex: 1, minWidth: 36, '& input': { MozAppearance: 'textfield' }, '& input::-webkit-inner-spin-button, & input::-webkit-outer-spin-button': { display: 'none' } }} />
      <IconButton aria-label={`More ${label}`} sx={btn} onClick={() => set((value || 0) + step)}><Icon name="plus" size={18} /></IconButton>
    </Box>
  );
}

const ROW = '24px minmax(0,1fr) minmax(0,1fr) 48px';
const ROW_ONE = '24px minmax(0,1fr) 48px';

export default function Workout() {
  const data = useData();
  const session = data.activeSession;
  const { showToast, showConfirm, startRestTimer, setPage } = useUI();
  const [summary, setSummary] = useState(null);
  const [notes, setNotes] = useState('');
  const [picking, setPicking] = useState(false);
  const unit = weightUnit(data.settings);

  if (!session && !summary) {
    return <Empty icon="play" title="No active workout" text="Start one from Today." />;
  }

  const exList = (session && session.exercises) || [];

  const setField = (exIdx, setIdx, field, value) =>
    updateActiveSession(s => { s.exercises[exIdx].sets[setIdx][field] = value; });

  const toggleSet = (exIdx, setIdx) => {
    let becameDone = false;
    const next = updateActiveSession(s => {
      const set = s.exercises[exIdx].sets[setIdx];
      set.completed = !set.completed;
      becameDone = set.completed;
      if (becameDone) {
        const ex = s.exercises[exIdx];
        // First time doing an exercise is not a record worth announcing
        set.pr = !!ex.previousSets && isPersonalRecord(getSessions(), ex.exerciseId, set, trackingOf(ex));
        if (set.pr) { s.prs = s.prs || []; if (!s.prs.includes(ex.exerciseId)) s.prs.push(ex.exerciseId); }
      } else set.pr = false;
    });
    if (!becameDone || !next) return;
    if (next.exercises[exIdx].sets[setIdx].pr) showToast('New personal record', 'success');
    const settings = getSettings();
    if (settings.enableRestTimer !== false) {
      const rest = next.exercises[exIdx].rest || settings.defaultRest;
      if (rest > 0) startRestTimer(rest);
    }
  };

  const addSet = (exIdx) => updateActiveSession(s => {
    const ex = s.exercises[exIdx];
    const last = ex.sets[ex.sets.length - 1];
    ex.sets.push({
      reps: last ? last.reps : ex.targetReps || 0, weight: last ? last.weight : 0,
      duration: last ? last.duration : ex.targetDuration || 0, completed: false
    });
  });

  const removeExercise = (exIdx) => showConfirm('Remove exercise', `Remove ${exList[exIdx].name} from this workout?`,
    () => updateActiveSession(s => { s.exercises.splice(exIdx, 1); }), 'Remove', true);

  const finish = () => {
    setNotes(session.notes || '');
    setSummary({ elapsed: Math.floor((Date.now() - session.startedAt) / 1000) });
    if ((session.prs || []).length > 0) setTimeout(fireConfetti, 500);
  };

  const save = () => {
    const before = earnedBadgeIds({ sessions: getSessions(), bodyProgress: data.bodyProgress });
    saveSession({
      id: session.id, routineId: session.routineId, routineName: session.routineName, category: session.category,
      date: session.date, duration: summary.elapsed,
      exercises: exList.map(ex => ({ exerciseId: ex.exerciseId, sets: (ex.sets || []).filter(s => s.completed) })).filter(ex => ex.sets.length > 0),
      notes, prs: session.prs || []
    });
    clearActiveSession();
    setSummary(null);
    showToast('Workout saved', 'success');
    setPage('today');
    const newBadges = [...earnedBadgeIds({ sessions: getSessions(), bodyProgress: data.bodyProgress })].filter(id => !before.has(id));
    if (newBadges.length) {
      const names = newBadges.map(id => BADGES.find(b => b.id === id).title).join(', ');
      setTimeout(() => { fireConfetti(); showToast(`Badge earned: ${names}`, 'success', 5000); }, 900);
    }
    const streak = calculateStreak(getSessions());
    if (!newBadges.length && [7, 14, 21, 30, 50, 100].includes(streak)) {
      setTimeout(() => { fireConfetti(); showToast(`${streak}-day streak`, 'success', 5000); }, 800);
    }
  };

  const discard = () => showConfirm('Discard workout', 'All data from this workout will be lost.', () => {
    clearActiveSession(); setSummary(null); setPage('today'); showToast('Workout discarded', 'info');
  }, 'Discard', true);

  const totalSets = exList.reduce((sum, ex) => sum + (ex.sets || []).filter(s => s.completed).length, 0);
  const totalExercises = exList.filter(ex => (ex.sets || []).some(s => s.completed)).length;
  const head = { fontSize: 12, fontWeight: 600, color: 'text.secondary', textAlign: 'center' };

  return (
    <Box id="page-workout">
      {session && (
        <>
          <Box component="header" sx={{
            position: 'sticky', top: 0, zIndex: 1000, display: 'flex', alignItems: 'center', gap: 1,
            mx: { xs: -2, md: 0 }, px: { xs: 1, md: 0 }, mt: { xs: -2, md: 0 }, mb: 2,
            pt: { xs: 'calc(8px + env(safe-area-inset-top))', md: 0 }, pb: 1,
            bgcolor: 'background.default', borderBottom: 1, borderColor: 'divider'
          }}>
            <IconButton aria-label="Back to Today" onClick={() => setPage('today')}><Icon name="arrow-left" /></IconButton>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h4" component="h1" noWrap>{session.routineName}</Typography>
              <ElapsedTimer startedAt={session.startedAt} />
            </Box>
            <Button variant="contained" onClick={finish} sx={{ minHeight: 44 }}>Finish</Button>
          </Box>

          <Stack spacing={2}>
            {exList.length === 0 && (
              <Typography color="text.secondary" sx={{ textAlign: 'center', py: 4 }}>Empty workout. Add your first exercise.</Typography>
            )}
            {exList.map((ex, exIdx) => {
              const tracking = trackingOf(ex);
              const timed = tracking === 'time';
              const band = tracking === 'band';
              const single = timed || tracking === 'reps'; // one number to log
              const hint = prevLabel(ex.previousSets && ex.previousSets[0], tracking, unit);
              return (
                <Panel key={`${ex.exerciseId}-${exIdx}`} sx={{ p: 0, overflow: 'hidden' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: 2, pr: 0.5, pt: 1.5, pb: 0.5 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <MuscleDot group={ex.muscleGroup} />{ex.name}
                      </Typography>
                      {hint && <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>Last time: {hint}</Typography>}
                    </Box>
                    <IconButton aria-label={`Remove ${ex.name}`} onClick={() => removeExercise(exIdx)}><Icon name="x" size={18} /></IconButton>
                  </Box>

                  <Box sx={{ display: 'grid', gridTemplateColumns: single ? ROW_ONE : ROW, gap: 0.5, px: 2, py: 0.5 }}>
                    <span />
                    {single ? <Typography sx={head}>{timed ? 'Seconds' : 'Reps'}</Typography> : <>
                      <Typography sx={head}>{band ? 'Band' : `Weight (${unit})`}</Typography>
                      <Typography sx={head}>Reps</Typography>
                    </>}
                    <span />
                  </Box>

                  {(ex.sets || []).map((set, setIdx) => (
                    <Box key={setIdx} sx={{
                      display: 'grid', gridTemplateColumns: single ? ROW_ONE : ROW, gap: 0.5, px: 2, py: 0.75, alignItems: 'center',
                      bgcolor: set.completed ? 'color-mix(in srgb, var(--accent) 12%, transparent)' : 'transparent'
                    }}>
                      <Box sx={{ fontFamily: MONO, fontSize: 14, color: 'text.secondary', textAlign: 'center' }}>
                        {set.pr ? <Icon name="trophy" size={16} sx={{ color: 'primary.main' }} /> : setIdx + 1}
                      </Box>
                      {timed ? (
                        <Stepper label="Seconds" step={5} min={1} max={3600} value={set.duration} onChange={v => setField(exIdx, setIdx, 'duration', v)} />
                      ) : single ? (
                        <Stepper label="Reps" value={set.reps} onChange={v => setField(exIdx, setIdx, 'reps', v)} />
                      ) : <>
                        {band ? (
                          <TextField select size="small" value={set.weight || 2} slotProps={{ htmlInput: { 'aria-label': 'Band level' } }}
                            onChange={e => setField(exIdx, setIdx, 'weight', parseInt(e.target.value, 10))}>
                            {BAND_LEVELS.map(b => <MenuItem key={b.value} value={b.value}>{b.label}</MenuItem>)}
                          </TextField>
                        ) : (
                          <Stepper label="Weight" step={unit === 'lbs' ? 5 : 2.5} value={set.weight} onChange={v => setField(exIdx, setIdx, 'weight', v)} />
                        )}
                        <Stepper label="Reps" value={set.reps} onChange={v => setField(exIdx, setIdx, 'reps', v)} />
                      </>}
                      <IconButton aria-label="Complete set" aria-pressed={!!set.completed} onClick={() => toggleSet(exIdx, setIdx)}
                        sx={{
                          width: 48, height: 48, border: 1, borderColor: set.completed ? 'primary.main' : 'divider', borderRadius: '50%',
                          bgcolor: set.completed ? 'primary.main' : 'transparent', color: set.completed ? 'primary.contrastText' : 'text.secondary',
                          '&:hover': { bgcolor: set.completed ? 'primary.main' : 'action.hover' }
                        }}>
                        <Icon name="check" />
                      </IconButton>
                    </Box>
                  ))}

                  <Box sx={{ px: 1, py: 0.5 }}>
                    <Button size="small" color="inherit" sx={{ color: 'text.secondary' }} startIcon={<Icon name="plus" />} onClick={() => addSet(exIdx)}>Add set</Button>
                  </Box>
                </Panel>
              );
            })}
            <Button variant="outlined" size="large" startIcon={<Icon name="plus" />} onClick={() => setPicking(true)} sx={{ minHeight: 52 }}>Add exercise</Button>
          </Stack>
        </>
      )}

      <ExercisePicker open={picking} onClose={() => setPicking(false)} onSelect={(id) => addExerciseToSession(id)} />

      <Modal open={!!summary} onClose={() => setSummary(null)} title="Workout summary" maxWidth={480}>
        {summary && session && (
          <Stack spacing={2.5}>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h2">Workout complete</Typography>
              <Typography color="text.secondary">{session.routineName}</Typography>
            </Box>
            <Box>
              {[['Duration', formatDuration(summary.elapsed)], ['Exercises', totalExercises], ['Sets completed', totalSets], ['PRs', (session.prs || []).length]].map(([k, v]) => (
                <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between', py: 1, borderBottom: 1, borderColor: 'divider' }}>
                  <Typography color="text.secondary">{k}</Typography>
                  <Typography sx={{ fontFamily: MONO, fontWeight: 600 }}>{v}</Typography>
                </Box>
              ))}
            </Box>
            <ShareButton variant="outlined" fullWidth filename="workout.png" buildCard={() => ({
              kicker: (session.prs || []).length ? 'New personal record' : 'Workout complete', title: session.routineName,
              stats: [
                { value: formatDuration(summary.elapsed), label: 'time' }, { value: totalSets, label: 'sets' },
                { value: totalExercises, label: totalExercises === 1 ? 'exercise' : 'exercises' }, { value: (session.prs || []).length, label: (session.prs || []).length === 1 ? 'record' : 'records' }
              ]
            })} />
            <TextField id="session-notes" label="Notes (optional)" multiline minRows={2} value={notes} onChange={e => setNotes(e.target.value)} />
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button color="error" variant="outlined" sx={{ flex: 1 }} onClick={discard}>Discard</Button>
              <Button variant="contained" sx={{ flex: 2 }} startIcon={<Icon name="check" />} onClick={save}>Save workout</Button>
            </Box>
          </Stack>
        )}
      </Modal>
    </Box>
  );
}
