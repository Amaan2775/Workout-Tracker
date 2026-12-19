import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import List from '@mui/material/List';
import ListItemButton from '@mui/material/ListItemButton';
import ListItemText from '@mui/material/ListItemText';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useData } from '../lib/useData.js';
import { MUSCLE_GROUPS, getAllExercises, getTracking } from '../data/exerciseLibrary.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import ExpandingSearch from './ExpandingSearch.jsx';
import CustomExerciseModal from './CustomExercise.jsx';
import { MuscleDot } from './Muscle.jsx';
import ExerciseDetail from './ExerciseDetail.jsx';

export function FilterChips({ options, value, onChange, nowrap }) {
  return (
    <Box sx={{ display: 'flex', gap: 1, overflowX: 'auto', scrollbarWidth: 'none', '&::-webkit-scrollbar': { display: 'none' }, pb: 0.5, flexWrap: { xs: 'nowrap', md: nowrap ? 'nowrap' : 'wrap' } }}>
      {['All', ...options].map(o => (
        <Chip key={o} label={o} clickable onClick={() => onChange(o)} color="default"
          variant={value === o ? 'filled' : 'outlined'} sx={{ flexShrink: 0, height: 36, ...(value === o && { bgcolor: 'primaryContainer.main', color: 'primaryContainer.contrastText', '&:hover': { bgcolor: 'primaryContainer.main' } }) }} />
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
  const [detail, setDetail] = useState(null);
  const [selected, setSelected] = useState([]); // exercise ids, in the order picked
  const toggle = (id) => setSelected(s => (s.includes(id) ? s.filter(x => x !== id) : [...s, id]));
  const close = () => { setSelected([]); onClose(); };
  const add = () => { selected.forEach(onSelect); close(); };

  const list = getAllExercises().filter(ex => {
    if (group !== 'All' && ex.muscleGroup !== group) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!ex.name.toLowerCase().includes(q) && !ex.muscleGroup.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <Modal open={open} onClose={close} title="Add exercise" zIndex={1450}
      headerAction={<Button size="small" sx={{ mr: 0.5 }} onClick={() => setCreating(true)}>Create exercise</Button>}
      actions={
        <Box sx={{ p: 2, borderTop: 1, borderColor: 'divider', pb: 'calc(16px + env(safe-area-inset-bottom))' }}>
          <Button variant="contained" size="large" fullWidth disabled={!selected.length} onClick={add}>
            {selected.length ? `Add ${selected.length} ${selected.length === 1 ? 'exercise' : 'exercises'}` : 'Select exercises'}
          </Button>
        </Box>
      }>
      {/* Search covers every muscle group, so opening it resets the filter */}
      <Box sx={{ mb: 1.5 }}>
        <ExpandingSearch value={search} onChange={setSearch} label="Search exercises" onOpen={() => setGroup('All')}>
          <FilterChips options={MUSCLE_GROUPS} value={group} onChange={setGroup} nowrap />
        </ExpandingSearch>
      </Box>
      <List sx={{ maxHeight: { xs: 'none', sm: 400 }, overflowY: 'auto', ...(list.length && { border: 1, borderColor: 'divider', borderRadius: 4 }) }} disablePadding>
        {list.map(ex => (
          <ListItemButton component="div" key={ex.id} className="picker-item" divider sx={{ minHeight: 56, gap: 1.5 }} selected={selected.includes(ex.id)} aria-pressed={selected.includes(ex.id)} onClick={() => toggle(ex.id)}>
            <MuscleDot group={ex.muscleGroup} />
            <ListItemText primary={ex.name} secondary={`${ex.muscleGroup} · ${ex.equipment || 'Other'}`} slotProps={{ primary: { fontWeight: 600, fontSize: 15 }, secondary: { fontSize: 12 } }} />
            {getTracking(ex) === 'time' && <Icon name="timer" size={18} />}
            <IconButton size="small" aria-label={`About ${ex.name}`} onClick={e => { e.stopPropagation(); setDetail(ex.id); }}><Icon name="info" size={18} /></IconButton>
            <Box sx={{ display: 'flex', color: selected.includes(ex.id) ? 'primary.main' : 'text.secondary' }}>
              <Icon name={selected.includes(ex.id) ? 'check-circle' : 'plus-circle'} size={22} />
            </Box>
          </ListItemButton>
        ))}
      </List>
      {list.length === 0 && <Typography color="text.secondary" sx={{ textAlign: 'center', py: 3 }}>No match.</Typography>}
      <CustomExerciseModal open={creating} onClose={() => setCreating(false)} zIndex={1500} />
      <ExerciseDetail exerciseId={detail} onClose={() => setDetail(null)} zIndex={1500} />
    </Modal>
  );
}
