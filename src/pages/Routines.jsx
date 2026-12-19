import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import DialogActions from '@mui/material/DialogActions';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { getExerciseById } from '../data/exerciseLibrary.js';
import { deleteRoutine, generateId, getRoutineById, getSettings, saveRoutine } from '../lib/storage.js';
import { startWorkout } from '../lib/startWorkout.js';
import { newRoutineSlot } from '../lib/stats.js';
import AiPlan from '../components/AiPlan.jsx';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import NumField from '../components/NumField.jsx';
import { MuscleDot } from '../components/Muscle.jsx';
import { ExercisePicker } from '../components/Pickers.jsx';
import { Empty, PageHeader, Panel } from '../components/ui.jsx';
import { ProgramCard, ReadyMadeSheet } from '../components/Programs.jsx';
import { MONO } from '../theme/theme.js';

const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;

/* ---------------- Editor ---------------- */

function RoutineEditor({ routineId, onClose }) {
  const open = routineId !== null;
  const { showToast, showConfirm } = useUI();
  const [name, setName] = useState('');
  const [slots, setSlots] = useState([]);
  const [picker, setPicker] = useState(false);
  const [more, setMore] = useState(null); // index of slot showing rest and notes

  const existing = routineId && routineId !== 'new' ? getRoutineById(routineId) : null;

  useEffect(() => {
    if (!open) return;
    setName(existing ? existing.name : '');
    setSlots(existing ? JSON.parse(JSON.stringify(existing.exercises || [])) : []);
    setMore(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routineId]);

  const patch = (idx, changes) => setSlots(list => list.map((s, i) => (i === idx ? { ...s, ...changes } : s)));
  const num = (v) => parseInt(v, 10) || 0;
  const move = (idx, dir) => setSlots(list => {
    const to = idx + dir;
    if (to < 0 || to >= list.length) return list;
    const copy = [...list];
    [copy[idx], copy[to]] = [copy[to], copy[idx]];
    return copy;
  });

  const save = () => {
    if (!name.trim()) { showToast('Give the routine a name', 'warning'); return; }
    saveRoutine({
      id: existing ? existing.id : generateId(),
      name: name.trim(), category: existing ? existing.category : 'Custom', exercises: slots,
      createdAt: existing ? existing.createdAt : new Date().toISOString()
    });
    showToast('Saved', 'success');
    onClose();
  };

  const copy = () => {
    saveRoutine({ ...existing, id: generateId(), name: `${existing.name} copy`, createdAt: new Date().toISOString() });
    showToast('Copied', 'success');
    onClose();
  };

  const remove = () => showConfirm('Delete routine', `Delete ${existing.name}? This cannot be undone.`,
    () => { deleteRoutine(existing.id); showToast('Deleted', 'success'); onClose(); }, 'Delete', true);

  return (
    <>
      <Modal open={open} onClose={onClose} title={existing ? 'Edit routine' : 'New routine'} maxWidth={640}
        actions={
          <DialogActions sx={{ p: 2, justifyContent: 'space-between' }}>
            <Button color="inherit" onClick={onClose}>Cancel</Button>
            <Button variant="contained" size="large" onClick={save} sx={{ minWidth: 140 }}>Save</Button>
          </DialogActions>
        }>
        <Stack spacing={2} sx={{ pt: 1 }}>
          <TextField id="routine-name" label="Name" value={name} onChange={e => setName(e.target.value)} placeholder="Push day" fullWidth />

          {slots.map((slot, idx) => {
            const ex = getExerciseById(slot.exerciseId);
            if (!ex) return null;
            const timed = slot.duration !== null && slot.duration !== undefined;
            return (
              <Panel key={idx} sx={{ bgcolor: 'surfaceHigh', p: 1.5 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                  <MuscleDot group={ex.muscleGroup} />
                  <Typography sx={{ fontWeight: 600, flex: 1, minWidth: 0, ml: 0.5 }} noWrap>{ex.name}</Typography>
                  {idx < slots.length - 1 && (
                    <IconButton size="small" aria-label={slot.linkNext ? 'Unlink from next exercise' : 'Superset with next exercise'} title="Superset with next"
                      onClick={() => patch(idx, { linkNext: !slot.linkNext })} sx={{ color: slot.linkNext ? 'primary.main' : 'text.secondary' }}>
                      <Icon name="link" size={20} />
                    </IconButton>
                  )}
                  <IconButton size="small" aria-label="Move up" disabled={idx === 0} onClick={() => move(idx, -1)}><Icon name="chevron-up" size={20} /></IconButton>
                  <IconButton size="small" aria-label="Move down" disabled={idx === slots.length - 1} onClick={() => move(idx, 1)}><Icon name="chevron-down" size={20} /></IconButton>
                  <IconButton size="small" aria-label="Remove exercise" onClick={() => setSlots(list => list.filter((_, i) => i !== idx))}><Icon name="x" size={20} /></IconButton>
                </Box>
                <Box sx={{ display: 'flex', gap: 1.5, mt: 1.5, alignItems: 'center' }}>
                  <NumField label="Sets" value={slot.sets} min={1} max={20} sx={{ flex: 1 }} onChange={e => patch(idx, { sets: num(e.target.value) })} />
                  {timed
                    ? <NumField label="Seconds" value={slot.duration || 30} min={5} max={600} sx={{ flex: 1 }} onChange={e => patch(idx, { duration: num(e.target.value) })} />
                    : <NumField label="Reps" value={slot.reps ?? 10} min={1} max={100} sx={{ flex: 1 }} onChange={e => patch(idx, { reps: num(e.target.value) })} />}
                  <Button size="small" color="inherit" sx={{ color: 'text.secondary' }} onClick={() => setMore(more === idx ? null : idx)}>
                    {more === idx ? 'Less' : 'More'}
                  </Button>
                </Box>
                {slot.linkNext && <Typography variant="caption" color="primary" sx={{ display: 'block', mt: 1 }}>Superset with the next exercise: no rest between them.</Typography>}
                {more === idx && (
                  <Stack spacing={1.5} sx={{ mt: 1.5 }}>
                    <NumField label="Rest (seconds)" value={slot.rest ?? 60} min={0} max={300} onChange={e => patch(idx, { rest: num(e.target.value) })} />
                    <TextField size="small" fullWidth placeholder="Notes" value={slot.notes || ''} onChange={e => patch(idx, { notes: e.target.value })} />
                  </Stack>
                )}
              </Panel>
            );
          })}

          <Button variant={slots.length ? 'outlined' : 'contained'} size="large" startIcon={<Icon name="plus" />}
            onClick={() => setPicker(true)} sx={{ minHeight: 52 }}>Add exercise</Button>

          {existing && (
            <Box sx={{ display: 'flex', justifyContent: 'center', gap: 1 }}>
              <Button color="inherit" sx={{ color: 'text.secondary' }} onClick={copy}>Copy routine</Button>
              <Button color="error" onClick={remove}>Delete routine</Button>
            </Box>
          )}
        </Stack>
      </Modal>

      <ExercisePicker open={picker} onClose={() => setPicker(false)}
        onSelect={(id) => setSlots(list => [...list, newRoutineSlot(getExerciseById(id), getSettings().defaultRest)])} />
    </>
  );
}

/* ---------------- List ---------------- */

export default function Routines() {
  const { routines } = useData();
  const ui = useUI();
  const [editing, setEditing] = useState(null);
  const [ready, setReady] = useState(false);
  const [ai, setAi] = useState(false);

  return (
    <Box id="page-routines">
      <PageHeader title="Routines">
        <Button color="inherit" size="small" sx={{ bgcolor: 'surfaceHigh', border: 1, borderColor: 'divider', px: 1, minWidth: 0 }} startIcon={<Icon name="sparkles" size={18} />} onClick={() => setAi(true)}>AI</Button>
        <Button id="ready-made-open" color="inherit" size="small" sx={{ bgcolor: 'surfaceHigh', border: 1, borderColor: 'divider', px: 1.25 }} onClick={() => setReady(true)}>Ready-made</Button>
        <Button variant="contained" size="small" startIcon={<Icon name="plus" />} onClick={() => setEditing('new')}>New</Button>
      </PageHeader>

      <ProgramCard />

      {routines.length === 0 ? (
        <Empty icon="dumbbell" title="No routines yet" text="Make one, or pick a ready-made routine on Today.">
          <Button variant="contained" startIcon={<Icon name="plus" />} onClick={() => setEditing('new')}>New routine</Button>
        </Empty>
      ) : (
        <Stack spacing={1.5}>
          {routines.map((routine, i) => {
            const slots = routine.exercises || [];
            const sets = slots.reduce((sum, e) => sum + (e.sets || 0), 0);
            return (
              <Panel key={routine.id} sx={{ display: 'flex', alignItems: 'center', gap: 1.5, p: 0, overflow: 'hidden' }}>
                <Box component="button" type="button" onClick={() => setEditing(routine.id)} aria-label={`Edit ${routine.name}`}
                  sx={{
                    all: 'unset', boxSizing: 'border-box', cursor: 'pointer', flex: 1, minWidth: 0, p: 2,
                    '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 }
                  }}>
                  <Typography variant="h5" noWrap>{routine.name}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ fontFamily: MONO }}>
                    {plural(slots.length, 'exercise')} · ~{Math.max(5, Math.round(sets * 2))} min
                  </Typography>
                </Box>
                <Button variant={i === 0 ? 'contained' : 'outlined'} color={i === 0 ? 'primary' : 'inherit'} startIcon={<Icon name="play" />}
                  sx={{ mr: 2, minHeight: 48, borderRadius: 999, borderColor: 'divider', ...(i === 0 ? {} : { bgcolor: 'surfaceHigh' }) }}
                  onClick={() => startWorkout(ui, routine)}>Start</Button>
              </Panel>
            );
          })}
        </Stack>
      )}
      <AiPlan open={ai} onClose={() => setAi(false)} />
      <ReadyMadeSheet open={ready} onClose={() => setReady(false)} />
      <RoutineEditor routineId={editing} onClose={() => setEditing(null)} />
    </Box>
  );
}
