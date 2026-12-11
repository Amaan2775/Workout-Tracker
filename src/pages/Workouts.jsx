import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import DialogActions from '@mui/material/DialogActions';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import Switch from '@mui/material/Switch';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import FormControlLabel from '@mui/material/FormControlLabel';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { BAND_LEVELS, CATEGORIES, bandLabel, getExerciseById } from '../data/exerciseLibrary.js';
import {
  getActiveSession, clearActiveSession, deleteRoutine, generateId, getRoutineById, getSessions, getSettings,
  saveRoutine, saveSession
} from '../lib/storage.js';
import { beginSession, updateActiveSession } from '../lib/session.js';
import { calculateStreak, isPersonalRecord, newRoutineSlot } from '../lib/stats.js';
import { formatDuration, formatTimerDisplay, weightUnit } from '../lib/format.js';
import { fireConfetti } from '../lib/feedback.js';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import NumField from '../components/NumField.jsx';
import { MuscleBadge, MuscleIcon } from '../components/Muscle.jsx';
import { ExercisePicker } from '../components/Pickers.jsx';
import { Empty, PageHeader, Panel } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';

const trackingOf = (ex) => ex.tracking || (ex.timeBased ? 'time' : 'weight');
const LOAD_HEAD = { weight: 'Weight', reps: 'Added', band: 'Band', time: '' };

function prevLabel(prev, tracking, unit) {
  if (!prev) return '—';
  if (tracking === 'time') return `${prev.duration}s`;
  if (tracking === 'band') return `${prev.reps}r · ${bandLabel(prev.weight)}`;
  if (tracking === 'reps') return prev.weight ? `${prev.reps}r +${prev.weight}${unit}` : `${prev.reps}r`;
  return `${prev.reps}r @ ${prev.weight}${unit}`;
}

/* ---------------- Routine editor ---------------- */

function RoutineEditor({ routineId, onClose }) {
  const open = routineId !== null;
  const { showToast } = useUI();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [slots, setSlots] = useState([]);
  const [picker, setPicker] = useState(false);
  const [dragFrom, setDragFrom] = useState(null);

  const existing = routineId && routineId !== 'new' ? getRoutineById(routineId) : null;

  useEffect(() => {
    if (!open) return;
    setName(existing ? existing.name : '');
    setCategory(existing ? existing.category : CATEGORIES[0]);
    setSlots(existing ? JSON.parse(JSON.stringify(existing.exercises || [])) : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routineId]);

  const patch = (idx, changes) => setSlots(list => list.map((s, i) => (i === idx ? { ...s, ...changes } : s)));
  const num = (v) => parseInt(v, 10) || 0;

  const save = () => {
    if (!name.trim()) { showToast('Please enter a routine name', 'warning'); return; }
    saveRoutine({
      id: existing ? existing.id : generateId(),
      name: name.trim(), category, exercises: slots,
      createdAt: existing ? existing.createdAt : new Date().toISOString()
    });
    showToast(existing ? 'Routine updated' : 'Routine created', 'success');
    onClose();
  };

  const drop = (to) => {
    if (dragFrom === null || dragFrom === to) return;
    setSlots(list => {
      const copy = [...list];
      const [moved] = copy.splice(dragFrom, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
    setDragFrom(null);
  };

  return (
    <>
      <Modal open={open} onClose={onClose} title={existing ? 'Edit routine' : 'New routine'} maxWidth={700}
        actions={
          <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
            <Button color="inherit" onClick={onClose}>Cancel</Button>
            <Button variant="contained" startIcon={<Icon name="check" />} onClick={save}>{existing ? 'Save changes' : 'Create routine'}</Button>
          </DialogActions>
        }>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField id="routine-name" label="Routine name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Push day A" fullWidth />
          <TextField id="routine-category" select label="Category" value={category} onChange={e => setCategory(e.target.value)} fullWidth>
            {CATEGORIES.map(c => <MenuItem key={c} value={c}>{c}</MenuItem>)}
          </TextField>

          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <Typography variant="h6">Exercises ({slots.length})</Typography>
            <Button variant="contained" size="small" startIcon={<Icon name="plus" />} onClick={() => setPicker(true)}>Add exercise</Button>
          </Box>

          {slots.length === 0 && <Empty icon="clipboard-list" text="Add exercises to your routine" />}
          {slots.map((slot, idx) => {
            const ex = getExerciseById(slot.exerciseId);
            if (!ex) return null;
            const timed = slot.duration !== null && slot.duration !== undefined;
            return (
              <Panel key={idx} sx={{ opacity: dragFrom === idx ? 0.5 : 1, bgcolor: 'surfaceHigh' }}
                onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); drop(idx); }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1.5 }}>
                  <Box draggable onDragStart={() => setDragFrom(idx)} onDragEnd={() => setDragFrom(null)} sx={{ cursor: 'grab', display: 'flex', color: 'text.secondary' }}>
                    <Icon name="grip-vertical" />
                  </Box>
                  <Typography sx={{ fontWeight: 600, flex: 1, minWidth: 0 }} noWrap>{ex.name}</Typography>
                  <MuscleBadge group={ex.muscleGroup} />
                  <IconButton size="small" aria-label="Remove exercise" onClick={() => setSlots(list => list.filter((_, i) => i !== idx))}>
                    <Icon name="x" />
                  </IconButton>
                </Box>
                <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1.5, alignItems: 'center' }}>
                  <FormControlLabel sx={{ mr: 0 }} label={timed ? 'Time' : 'Reps'}
                    control={<Switch checked={timed} onChange={e => patch(idx, e.target.checked ? { duration: 30, reps: null } : { duration: null, reps: 12 })} />} />
                  <NumField label="Sets" value={slot.sets} min={1} max={20} sx={{ width: 84 }} onChange={e => patch(idx, { sets: num(e.target.value) })} />
                  {timed
                    ? <NumField label="Seconds" value={slot.duration || 30} min={5} max={600} sx={{ width: 100 }} onChange={e => patch(idx, { duration: num(e.target.value) })} />
                    : <NumField label="Reps" value={slot.reps ?? 12} min={1} max={100} sx={{ width: 100 }} onChange={e => patch(idx, { reps: num(e.target.value) })} />}
                  <NumField label="Rest (s)" value={slot.rest} min={0} max={300} sx={{ width: 100 }} onChange={e => patch(idx, { rest: num(e.target.value) })} />
                </Box>
                <TextField size="small" fullWidth placeholder="Notes (optional)" value={slot.notes || ''} sx={{ mt: 1.5 }}
                  onChange={e => patch(idx, { notes: e.target.value })} />
              </Panel>
            );
          })}
        </Stack>
      </Modal>

      <ExercisePicker open={picker} onClose={() => setPicker(false)}
        onSelect={(id) => setSlots(list => [...list, newRoutineSlot(getExerciseById(id), getSettings().defaultRest)])} />
    </>
  );
}

/* ---------------- Routines tab ---------------- */

function RoutinesTab({ onEdit }) {
  const { routines } = useData();
  const { showToast, showConfirm, setWorkoutsTab } = useUI();

  const start = (routine) => {
    const go = () => { beginSession(routine); setWorkoutsTab('session'); };
    if (getActiveSession()) {
      showConfirm('Active workout', 'You have an active workout in progress. Discard it and start a new one?',
        () => { clearActiveSession(); go(); }, 'Discard & start', true);
    } else go();
  };

  const copy = (routine) => {
    saveRoutine({ ...routine, id: generateId(), name: `${routine.name} (Copy)`, createdAt: new Date().toISOString() });
    showToast('Routine copied', 'success');
  };

  const remove = (routine) => showConfirm('Delete routine', 'Are you sure you want to delete this routine? This cannot be undone.',
    () => { deleteRoutine(routine.id); showToast('Routine deleted', 'success'); }, 'Delete', true);

  if (routines.length === 0) {
    return (
      <Empty icon="dumbbell" title="No routines yet" text="Create your first routine to get started.">
        <Button variant="contained" startIcon={<Icon name="plus" />} onClick={() => onEdit('new')}>New routine</Button>
      </Empty>
    );
  }

  return (
    <Grid container spacing={2}>
      {routines.map(routine => {
        const count = routine.exercises ? routine.exercises.length : 0;
        const sets = routine.exercises ? routine.exercises.reduce((sum, e) => sum + (e.sets || 0), 0) : 0;
        return (
          <Grid key={routine.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Panel sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <Typography variant="h4" component="h3">{routine.name}</Typography>
              <Box sx={{ mt: 0.5 }}><Chip size="small" label={routine.category} /></Box>
              <Stack direction="row" spacing={2} sx={{ my: 2, color: 'text.secondary', flexWrap: 'wrap' }}>
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><Icon name="dumbbell" size={16} />{count} exercises</Typography>
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><Icon name="layers" size={16} />{sets} sets</Typography>
                <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}><Icon name="clock" size={16} />~{Math.round(sets * 1.5)} min</Typography>
              </Stack>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: 'auto' }}>
                <Button variant="contained" startIcon={<Icon name="play" />} onClick={() => start(routine)}>Start</Button>
                <Box sx={{ flex: 1 }} />
                <IconButton aria-label="Edit routine" onClick={() => onEdit(routine.id)}><Icon name="pencil" /></IconButton>
                <IconButton aria-label="Copy routine" onClick={() => copy(routine)}><Icon name="copy" /></IconButton>
                <IconButton aria-label="Delete routine" onClick={() => remove(routine)}><Icon name="trash-2" /></IconButton>
              </Box>
            </Panel>
          </Grid>
        );
      })}
    </Grid>
  );
}

/* ---------------- Active session ---------------- */

function ElapsedTimer({ startedAt }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return <Typography sx={{ fontFamily: MONO, fontSize: 28, fontWeight: 500 }}>{formatTimerDisplay(Math.max(0, Math.floor((now - startedAt) / 1000)))}</Typography>;
}

const ROW = { xs: '28px minmax(0,1fr) minmax(0,1fr) 48px', md: '40px minmax(0,1fr) minmax(0,1fr) 1fr 56px' };

function SessionTab() {
  const data = useData();
  const session = data.activeSession;
  const { showToast, showConfirm, startRestTimer, setWorkoutsTab } = useUI();
  const [summary, setSummary] = useState(null);
  const [notes, setNotes] = useState('');
  const unit = weightUnit(data.settings);

  if (!session && !summary) {
    return <Empty icon="play" title="No active workout" text="Start a workout from the Routines tab to begin logging." />;
  }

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
        set.pr = isPersonalRecord(getSessions(), ex.exerciseId, set, trackingOf(ex));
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
    ex.sets.push({ reps: ex.targetReps || 0, weight: last ? last.weight : 0, duration: ex.targetDuration || 0, completed: false });
  });

  const finish = () => {
    setNotes(session.notes || '');
    setSummary({ elapsed: Math.floor((Date.now() - session.startedAt) / 1000) });
    if ((session.prs || []).length > 0) setTimeout(fireConfetti, 500);
  };

  const exList = (session && session.exercises) || [];

  const save = () => {
    saveSession({
      id: session.id, routineId: session.routineId, routineName: session.routineName, category: session.category,
      date: session.date, duration: summary.elapsed,
      exercises: exList.map(ex => ({ exerciseId: ex.exerciseId, sets: (ex.sets || []).filter(s => s.completed) })),
      notes, prs: session.prs || []
    });
    clearActiveSession();
    setSummary(null);
    showToast('Workout saved', 'success');
    setWorkoutsTab('routines');
    const streak = calculateStreak(getSessions());
    if ([7, 14, 21, 30, 50, 100].includes(streak)) {
      setTimeout(() => { fireConfetti(); showToast(`${streak}-day streak`, 'success', 5000); }, 800);
    }
  };

  const discard = () => showConfirm('Discard workout', 'Are you sure? All data from this session will be lost.', () => {
    clearActiveSession(); setSummary(null); setWorkoutsTab('routines'); showToast('Workout discarded', 'info');
  }, 'Discard', true);

  const totalSets = exList.reduce((sum, ex) => sum + (ex.sets || []).filter(s => s.completed).length, 0);
  const totalExercises = exList.filter(ex => (ex.sets || []).some(s => s.completed)).length;
  const head = { fontSize: 12, fontWeight: 600, color: 'text.secondary' };

  return (
    <>
      {session && (
        <Stack spacing={2}>
          <Panel sx={{ bgcolor: 'surfaceHigh' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, flexWrap: 'wrap' }}>
              <Box>
                <Typography variant="h3">{session.routineName}</Typography>
                <Chip size="small" label={session.category} sx={{ mt: 0.5 }} />
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <ElapsedTimer startedAt={session.startedAt} />
                <Button variant="contained" color="success" startIcon={<Icon name="check-circle" />} onClick={finish}>Finish</Button>
              </Box>
            </Box>
          </Panel>

          {exList.map((ex, exIdx) => {
            const tracking = trackingOf(ex);
            const timed = tracking === 'time';
            return (
              <Panel key={exIdx} sx={{ p: 0, overflow: 'hidden' }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, py: 1.5 }}>
                  <MuscleIcon group={ex.muscleGroup} />
                  <Typography variant="h5" sx={{ flex: 1 }}>{ex.name}</Typography>
                  <MuscleBadge group={ex.muscleGroup} />
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: ROW, gap: 1, px: 2, py: 0.5, alignItems: 'center' }}>
                  <Typography sx={head}>Set</Typography>
                  <Typography sx={head}>{timed ? 'Seconds' : 'Reps'}</Typography>
                  <Typography sx={head}>{tracking === 'band' ? 'Band' : LOAD_HEAD[tracking] ? `${LOAD_HEAD[tracking]} (${unit})` : ''}</Typography>
                  <Typography sx={{ ...head, display: { xs: 'none', md: 'block' } }}>Prev</Typography>
                  <span />
                </Box>

                {(ex.sets || []).map((set, setIdx) => {
                  const prev = ex.previousSets && ex.previousSets[setIdx];
                  return (
                    <Box key={setIdx} sx={{
                      display: 'grid', gridTemplateColumns: ROW, gap: 1, px: 2, py: 1, alignItems: 'center',
                      borderTop: 1, borderColor: 'divider',
                      bgcolor: set.completed ? 'color-mix(in srgb, var(--accent) 12%, transparent)' : 'transparent'
                    }}>
                      <Box sx={{ fontFamily: MONO, fontSize: 14, color: 'text.secondary', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                        {setIdx + 1}
                        {set.pr && <Icon name="trophy" size={14} sx={{ color: 'primary.main' }} />}
                      </Box>
                      {timed
                        ? <NumField aria-label="Seconds" defaultValue={set.duration} min={1} max={3600} onChange={e => setField(exIdx, setIdx, 'duration', parseFloat(e.target.value) || 0)} />
                        : <NumField aria-label="Reps" defaultValue={set.reps} min={0} max={999} onChange={e => setField(exIdx, setIdx, 'reps', parseFloat(e.target.value) || 0)} />}
                      {tracking === 'band' ? (
                        <TextField select size="small" defaultValue={set.weight || 2} slotProps={{ htmlInput: { 'aria-label': 'Band level' } }}
                          onChange={e => setField(exIdx, setIdx, 'weight', parseInt(e.target.value, 10))}>
                          {BAND_LEVELS.map(b => <MenuItem key={b.value} value={b.value}>{b.label}</MenuItem>)}
                        </TextField>
                      ) : timed ? <span /> : (
                        <NumField aria-label="Weight" defaultValue={set.weight} min={0} max={999} step={0.5} onChange={e => setField(exIdx, setIdx, 'weight', parseFloat(e.target.value) || 0)} />
                      )}
                      <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO, display: { xs: 'none', md: 'block' } }}>{prevLabel(prev, tracking, unit)}</Typography>
                      <IconButton aria-label="Complete set" aria-pressed={set.completed} onClick={() => toggleSet(exIdx, setIdx)}
                        sx={{ width: 44, height: 44, border: 1, borderColor: set.completed ? 'primary.main' : 'divider', borderRadius: '50%',
                          bgcolor: set.completed ? 'primary.main' : 'transparent', color: set.completed ? 'primary.contrastText' : 'text.secondary',
                          '&:hover': { bgcolor: set.completed ? 'primary.main' : 'action.hover' } }}>
                        <Icon name="check" />
                      </IconButton>
                    </Box>
                  );
                })}

                <Box sx={{ borderTop: 1, borderColor: 'divider', px: 1, py: 0.5 }}>
                  <Button size="small" color="inherit" startIcon={<Icon name="plus" />} onClick={() => addSet(exIdx)}>Add set</Button>
                </Box>
              </Panel>
            );
          })}
        </Stack>
      )}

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
            <TextField id="session-notes" label="Session notes (optional)" placeholder="How did it go?" multiline minRows={2} value={notes} onChange={e => setNotes(e.target.value)} />
            <Box sx={{ display: 'flex', gap: 1.5 }}>
              <Button color="error" variant="outlined" sx={{ flex: 1 }} startIcon={<Icon name="trash-2" />} onClick={discard}>Discard</Button>
              <Button variant="contained" sx={{ flex: 2 }} startIcon={<Icon name="check" />} onClick={save}>Save workout</Button>
            </Box>
          </Stack>
        )}
      </Modal>
    </>
  );
}

/* ---------------- Page ---------------- */

export default function Workouts() {
  const { workoutsTab, setWorkoutsTab } = useUI();
  const [editing, setEditing] = useState(null);

  return (
    <Box id="page-workouts">
      <PageHeader title="Workouts" subtitle="Routines and session log">
        <Button variant="contained" size="small" startIcon={<Icon name="plus" />} onClick={() => setEditing('new')}>New routine</Button>
      </PageHeader>

      <Tabs value={workoutsTab} onChange={(_, v) => setWorkoutsTab(v)} variant="fullWidth" sx={{ mb: 3, borderBottom: 1, borderColor: 'divider' }}>
        <Tab value="routines" label="Routines" />
        <Tab value="session" label="Log session" />
      </Tabs>

      {workoutsTab === 'routines' ? <RoutinesTab onEdit={setEditing} /> : <SessionTab />}
      <RoutineEditor routineId={editing} onClose={() => setEditing(null)} />
    </Box>
  );
}
