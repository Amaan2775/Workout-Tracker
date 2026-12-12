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
import { useData } from '../lib/useData.js';
import { MUSCLE_GROUPS, getAllExercises, getTracking } from '../data/exerciseLibrary.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import CustomExerciseModal from './CustomExercise.jsx';
import { MuscleBadge, MuscleIcon } from './Muscle.jsx';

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

// Choose an exercise (routine editor and live workout)
export function ExercisePicker({ open, onClose, onSelect }) {
  useData(); // re-render when custom exercises change
  const [group, setGroup] = useState('All');
  const [search, setSearch] = useState('');
  const [creating, setCreating] = useState(false);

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
      {list.length === 0 && <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>No match.</Typography>}
      <Button fullWidth startIcon={<Icon name="plus" />} sx={{ mt: 1.5 }} onClick={() => setCreating(true)}>Create exercise</Button>
      <CustomExerciseModal open={creating} onClose={() => setCreating(false)} zIndex={1500} />
    </Modal>
  );
}
