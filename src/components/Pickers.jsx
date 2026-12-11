import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import InputAdornment from '@mui/material/InputAdornment';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { MUSCLE_GROUPS, getAllExercises, getExerciseById, getTracking } from '../data/exerciseLibrary.js';
import { getSettings, saveRoutine } from '../lib/storage.js';
import { newRoutineSlot } from '../lib/stats.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import { MuscleBadge, MuscleIcon } from './Muscle.jsx';
import { Empty } from './ui.jsx';

export function FilterChips({ options, value, onChange }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', pb: 0.5, flexWrap: { xs: 'nowrap', md: 'wrap' } }}>
      {['All', ...options].map(o => (
        <Chip key={o} label={o} clickable onClick={() => onChange(o)} color={value === o ? 'primary' : 'default'}
          variant={value === o ? 'filled' : 'outlined'} sx={{ flexShrink: 0, height: 36, borderRadius: 3 }} />
      ))}
    </Box>
  );
}

// Choose an exercise (used by the routine editor)
export function ExercisePicker({ open, onClose, onSelect }) {
  useData(); // re-render when custom exercises change
  const [group, setGroup] = useState('All');
  const [search, setSearch] = useState('');

  const list = getAllExercises().filter(ex => {
    if (group !== 'All' && ex.muscleGroup !== group) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!ex.name.toLowerCase().includes(q) && !ex.muscleGroup.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <Modal open={open} onClose={onClose} title="Add exercise" zIndex={1450}>
      <TextField fullWidth placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} sx={{ mb: 1.5 }}
        slotProps={{ input: { startAdornment: <InputAdornment position="start"><Icon name="search" /></InputAdornment> }, htmlInput: { 'aria-label': 'Search exercises' } }} />
      <Box sx={{ mb: 1.5 }}><FilterChips options={MUSCLE_GROUPS} value={group} onChange={setGroup} /></Box>
      <List sx={{ maxHeight: { xs: 'none', sm: 400 }, overflowY: 'auto' }} disablePadding>
        {list.map(ex => (
          <ListItemButton key={ex.id} className="picker-item" sx={{ borderRadius: 3, gap: 1.5 }} onClick={() => { onSelect(ex.id); onClose(); }}>
            <MuscleIcon group={ex.muscleGroup} />
            <ListItemText primary={ex.name} slotProps={{ primary: { fontWeight: 600, fontSize: 14 } }} />
            <MuscleBadge group={ex.muscleGroup} />
            {getTracking(ex) === 'time' && <Icon name="timer" size={18} />}
          </ListItemButton>
        ))}
      </List>
    </Modal>
  );
}

// Choose a routine to append an exercise to (used by the library)
export function RoutinePicker({ exerciseId, onClose }) {
  const { routines } = useData();
  const { showToast, setPage } = useUI();

  const add = (routine) => {
    const ex = getExerciseById(exerciseId);
    if (ex) {
      saveRoutine({ ...routine, exercises: [...(routine.exercises || []), newRoutineSlot(ex, getSettings().defaultRest)] });
      showToast(`Added to ${routine.name}`, 'success');
    }
    onClose();
  };

  return (
    <Modal open={!!exerciseId} onClose={onClose} title="Select routine" maxWidth={420} zIndex={1450}>
      {routines.length === 0 ? (
        <Empty icon="dumbbell" text="No routines available. Create a routine first in the Workouts tab.">
          <Button variant="contained" size="small" onClick={() => { onClose(); setPage('workouts'); }}>Go to Workouts</Button>
        </Empty>
      ) : (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Select a routine to add this exercise to:</Typography>
          <List disablePadding sx={{ maxHeight: 320, overflowY: 'auto' }}>
            {routines.map(r => (
              <ListItemButton key={r.id} sx={{ borderRadius: 3, gap: 1.5 }} onClick={() => add(r)}>
                <Icon name="clipboard-list" /><ListItemText primary={r.name} />
              </ListItemButton>
            ))}
          </List>
        </>
      )}
    </Modal>
  );
}
