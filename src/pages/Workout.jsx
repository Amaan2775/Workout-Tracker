import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { BAND_LEVELS, bandLabel, getExerciseById } from '../data/exerciseLibrary.js';
import { clearActiveSession, getSessions, getSettings, saveSession } from '../lib/storage.js';
import { addExerciseToSession, priorSessions, updateActiveSession } from '../lib/session.js';
import { BADGES, earnedBadgeIds } from '../lib/badges.js';
import { calculateStreak, isPersonalRecord } from '../lib/stats.js';
import { formatDuration, formatTimerDisplay, weightUnit } from '../lib/format.js';
import { fireConfetti } from '../lib/feedback.js';
import { haptic, keepAwake } from '../lib/native.js';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import ShareButton from '../components/ShareButton.jsx';
import { overloadHint, plateauSessions } from '../lib/suggestions.js';
import PlateCalc from '../components/PlateCalc.jsx';
import QuickLog from '../components/QuickLog.jsx';
import ExerciseDetail from '../components/ExerciseDetail.jsx';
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
    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0, bgcolor: 'background.paper', border: 1, borderColor: 'divider', borderRadius: 2 }}>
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
  const [minutes, setMinutes] = useState('');
  const [picking, setPicking] = useState(false);
  const [quickFor, setQuickFor] = useState(null); // exercise index for quick log
  const [detailFor, setDetailFor] = useState(null); // exercise id for the form guide
  const [platesFor, setPlatesFor] = useState(null); // exercise index for plate calculator
  const unit = weightUnit(data.settings);

  // Screen stays on while a workout is open
  const live = !!session && !session.logged;
  useEffect(() => { if (!live) return undefined; keepAwake(true); return () => keepAwake(false); }, [live]);

  if (!session && !summary) {
    return <Empty icon="play" title="No active workout" text="Start one from Today." />;
  }

  const exList = (session && session.exercises) || [];

  const setField = (exIdx, setIdx, field, value) =>
    updateActiveSession(s => { s.exercises[exIdx].sets[setIdx][field] = value; });

  // Tick a set (or untick it). `values` fills reps / weight / duration first, used by quick log.
  const toggleSet = (exIdx, setIdx, values) => {
    let becameDone = false;
    const next = updateActiveSession(s => {
      const set = s.exercises[exIdx].sets[setIdx];
      if (values) Object.assign(set, values);
      set.completed = values ? true : !set.completed;
      becameDone = set.completed;
      if (becameDone) {
        const ex = s.exercises[exIdx];
        // First time doing an exercise is not a record worth announcing; warm-ups never count
        set.pr = !set.warmup && !!ex.previousSets && isPersonalRecord(priorSessions(s), ex.exerciseId, set, trackingOf(ex));
        if (set.pr) { s.prs = s.prs || []; if (!s.prs.includes(ex.exerciseId)) s.prs.push(ex.exerciseId); }
      } else { set.pr = false; delete set.effort; }
    });
    if (!becameDone || !next) return;
    const ex = next.exercises[exIdx];
    if (ex.sets[setIdx].pr) { showToast('New personal record', 'success'); haptic('success'); } else haptic('tap');
    const settings = getSettings();
    // No rest inside a superset: rest after the last exercise of the group
    if (settings.enableRestTimer !== false && !ex.linkNext && !session.logged) {
      const rest = ex.rest || settings.defaultRest;
      const rate = (v) => updateActiveSession(s => { s.exercises[exIdx].sets[setIdx].effort = v; });
      if (rest > 0) startRestTimer(rest, null, ex.sets[setIdx].warmup ? null : rate);
    }
  };

  const toggleWarmup = (exIdx, setIdx) => updateActiveSession(s => {
    const set = s.exercises[exIdx].sets[setIdx];
    set.warmup = !set.warmup;
    if (set.warmup) { set.pr = false; delete set.effort; }
  });

  // Fill the open sets with the suggested number
  const applyHint = (exIdx, patch) => updateActiveSession(s => {
    s.exercises[exIdx].sets.forEach(set => { if (!set.completed && !set.warmup) Object.assign(set, patch); });
  });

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
    setMinutes('');
    setSummary({ elapsed: session.logged ? 0 : Math.floor((Date.now() - session.startedAt) / 1000) });
    if ((session.prs || []).length > 0) setTimeout(fireConfetti, 500);
  };

  const save = () => {
    const before = earnedBadgeIds({ sessions: getSessions(), bodyProgress: data.bodyProgress });
    saveSession({
      id: session.id, routineId: session.routineId, routineName: session.routineName, category: session.category,
      date: session.date, duration: elapsed,
      // Warm-ups are kept apart so volume, PRs and set counts only see working sets
      exercises: exList.map(ex => ({
        exerciseId: ex.exerciseId,
        sets: (ex.sets || []).filter(s => s.completed && !s.warmup),
        warmups: (ex.sets || []).filter(s => s.completed && s.warmup)
      })).filter(ex => ex.sets.length > 0),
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

  const elapsed = summary ? (session && session.logged ? Math.max(0, parseInt(minutes, 10) || 0) * 60 : summary.elapsed) : 0;
  const totalSets = exList.reduce((sum, ex) => sum + (ex.sets || []).filter(s => s.completed && !s.warmup).length, 0);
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
            bgcolor: { xs: 'background.paper', md: 'background.default' }, borderBottom: 1, borderColor: 'divider'
          }}>
            <IconButton aria-label="Back to Today" onClick={() => setPage('today')}><Icon name="arrow-left" /></IconButton>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="h4" component="h1" noWrap>{session.routineName}</Typography>
              {session.logged
                ? <Typography sx={{ fontFamily: MONO, fontSize: 16, color: 'text.secondary' }}>{new Date(session.date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}</Typography>
                : <ElapsedTimer startedAt={session.startedAt} />}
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
              const tip = overloadHint(ex, unit);
              const stalled = plateauSessions(getSessions(), ex.exerciseId);
              const inGroup = ex.linkNext || (exIdx > 0 && exList[exIdx - 1].linkNext);
              const barbell = (getExerciseById(ex.exerciseId) || {}).equipment === 'Barbell';
              return (
                <Panel key={`${ex.exerciseId}-${exIdx}`} sx={{ p: 0, overflow: 'hidden', borderLeft: inGroup ? 4 : 1, borderLeftColor: inGroup ? 'primary.main' : 'divider' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: 2, pr: 0.5, pt: 1.5, pb: 0.5 }}>
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography variant="h5" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        <MuscleDot group={ex.muscleGroup} />{ex.name}
                      </Typography>
                      {hint && <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>Last time: {hint}</Typography>}
                      {tip && (
                        <Box sx={{ mt: 0.5 }}>
                          <Chip size="small" color="primary" variant="outlined" label={tip.apply ? tip.text : tip.text} clickable={!!tip.apply}
                            onClick={tip.apply ? () => applyHint(exIdx, tip.apply) : undefined} sx={{ height: 26 }} />
                          {stalled > 0 && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>Same best for {stalled} sessions. A small change may help.</Typography>}
                        </Box>
                      )}
                      {inGroup && <Chip size="small" label="Superset" sx={{ ml: hint ? 1 : 0, height: 22 }} />}
                    </Box>
                    <IconButton aria-label={`About ${ex.name}`} onClick={() => setDetailFor(ex.exerciseId)}><Icon name="info" size={20} /></IconButton>
                    {barbell && <IconButton aria-label="Plate calculator" onClick={() => setPlatesFor(exIdx)}><Icon name="scale" size={20} /></IconButton>}
                    <IconButton aria-label="Quick log" onClick={() => setQuickFor(exIdx)}><Icon name="keyboard" size={20} /></IconButton>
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
                      display: 'grid', gridTemplateColumns: single ? ROW_ONE : ROW, gap: 0.5, mx: 1, my: 0.5, px: 1, py: 0.5, alignItems: 'center', borderRadius: 3,
                      bgcolor: set.completed ? 'primaryContainer.main' : 'surfaceHigh',
                      color: set.completed ? 'primaryContainer.contrastText' : 'text.primary'
                    }}>
                      <Box component="button" type="button" onClick={() => toggleWarmup(exIdx, setIdx)}
                        aria-label={set.warmup ? 'Warm-up set. Tap to make it a working set' : 'Working set. Tap to mark as warm-up'}
                        title="Tap to mark as warm-up"
                        sx={{ all: 'unset', cursor: 'pointer', fontFamily: MONO, fontSize: 14, textAlign: 'center', minHeight: 32, display: 'grid', placeItems: 'center',
                          color: set.warmup ? 'primary.main' : 'text.secondary', fontWeight: set.warmup ? 700 : 400 }}>
                        {set.pr ? <Icon name="trophy" size={16} sx={{ color: 'primary.main' }} /> : set.warmup ? 'W' : ex.sets.slice(0, setIdx + 1).filter(x => !x.warmup).length}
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

                  <Box sx={{ px: 1, py: 1 }}>
                    <Button fullWidth color="inherit" sx={{ minHeight: 48, bgcolor: 'surfaceHigh', border: 1, borderColor: 'divider' }} startIcon={<Icon name="plus" />} onClick={() => addSet(exIdx)}>Add set</Button>
                  </Box>
                </Panel>
              );
            })}
            <Button variant="outlined" size="large" startIcon={<Icon name="plus" />} onClick={() => setPicking(true)} sx={{ minHeight: 52 }}>Add exercise</Button>
          </Stack>
        </>
      )}

      <QuickLog open={quickFor !== null} onClose={() => setQuickFor(null)} exercise={quickFor !== null ? exList[quickFor] : null}
        onLog={(values) => {
          const ex = exList[quickFor];
          let idx = ex.sets.findIndex(x => !x.completed);
          if (idx === -1) { addSet(quickFor); idx = ex.sets.length; }
          toggleSet(quickFor, idx, values);
        }} />
      <PlateCalc open={platesFor !== null} onClose={() => setPlatesFor(null)} unit={unit}
        initial={platesFor !== null ? ((exList[platesFor].sets.find(x => !x.completed) || exList[platesFor].sets[0] || {}).weight || 0) : 0} />

      <ExerciseDetail exerciseId={detailFor} onClose={() => setDetailFor(null)} />
      <ExercisePicker open={picking} onClose={() => setPicking(false)} onSelect={(id) => addExerciseToSession(id)} />

      <Modal open={!!summary} onClose={() => setSummary(null)} title="Workout summary" maxWidth={480}>
        {summary && session && (
          <Stack spacing={2.5}>
            <Box>
              <Typography variant="caption" color="primary">Workout complete</Typography>
              <Typography variant="h2">{session.routineName}</Typography>
            </Box>
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1 }}>
              {[...(session.logged ? [] : [['Duration', formatDuration(elapsed)]]), ['Exercises', totalExercises], ['Sets', totalSets], ['Records', (session.prs || []).length]].map(([k, v]) => (
                <Panel key={k} sx={{ p: 1.5 }}>
                  <Typography variant="caption" color="text.secondary" sx={{ display: 'block' }}>{k}</Typography>
                  <Typography sx={{ fontFamily: MONO, fontWeight: 600, color: k === 'Records' && v ? 'primary.main' : 'text.primary' }}>{v}</Typography>
                </Panel>
              ))}
            </Box>
            {session.logged && (
              <TextField label="Duration in minutes (optional)" type="number" value={minutes} onChange={e => setMinutes(e.target.value)}
                slotProps={{ htmlInput: { min: 0, max: 600, inputMode: 'numeric' } }} />
            )}
            <ShareButton variant="outlined" fullWidth filename="workout.png" buildCard={() => ({
              kicker: (session.prs || []).length ? 'New personal record' : 'Workout complete', title: session.routineName,
              stats: [
                ...(session.logged ? [] : [{ value: formatDuration(elapsed), label: 'time' }]), { value: totalSets, label: 'sets' },
                { value: totalExercises, label: totalExercises === 1 ? 'exercise' : 'exercises' }, { value: (session.prs || []).length, label: (session.prs || []).length === 1 ? 'record' : 'records' }
              ]
            })} />
            <TextField id="session-notes" label="Notes (optional)" multiline minRows={2} value={notes} onChange={e => setNotes(e.target.value)} />
            <Stack spacing={1}>
              <Button variant="contained" size="large" fullWidth onClick={save}>Save workout</Button>
              <Button color="error" fullWidth sx={{ minHeight: 48 }} onClick={discard}>Discard workout</Button>
            </Stack>
          </Stack>
        )}
      </Modal>
    </Box>
  );
}
