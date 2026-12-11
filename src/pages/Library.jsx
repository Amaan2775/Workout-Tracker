import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import {
  DIFFICULTIES, EQUIPMENT_LIST, MUSCLE_GROUPS, TRACKING_TYPES, getAllExercises, getExerciseById, getTracking
} from '../data/exerciseLibrary.js';
import { saveCustomExercise } from '../lib/storage.js';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { MuscleBadge, MuscleIcon } from '../components/Muscle.jsx';
import { FilterChips, RoutinePicker } from '../components/Pickers.jsx';
import { Empty, PageHeader, Panel } from '../components/ui.jsx';

function ExerciseDetail({ exerciseId, onClose, onAdd }) {
  const ex = exerciseId ? getExerciseById(exerciseId) : null;
  return (
    <Modal open={!!ex} onClose={onClose} title="Exercise" maxWidth={560}>
      {ex && (
        <Stack spacing={2.5}>
          <Box sx={{ textAlign: 'center' }}>
            <Box sx={{ width: 56, height: 56, borderRadius: 4, bgcolor: 'action.hover', display: 'grid', placeItems: 'center', mx: 'auto', mb: 1.5 }}>
              <MuscleIcon group={ex.muscleGroup} size={28} />
            </Box>
            <Typography variant="h2">{ex.name}</Typography>
            <Box sx={{ display: 'flex', gap: 1, justifyContent: 'center', flexWrap: 'wrap', mt: 1.5 }}>
              <MuscleBadge group={ex.muscleGroup} />
              <Chip size="small" label={ex.difficulty} /><Chip size="small" label={ex.equipment} />
              {getTracking(ex) === 'time' && <Chip size="small" icon={<Icon name="timer" size={16} />} label="Time-based" />}
            </Box>
          </Box>
          <Typography color="text.secondary" sx={{ lineHeight: 1.7 }}>{ex.description || 'Custom exercise.'}</Typography>
          {ex.secondaryMuscles?.length > 0 && (
            <Box>
              <Typography variant="overline" color="text.secondary">Secondary muscles</Typography>
              <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mt: 0.5 }}>{ex.secondaryMuscles.map(m => <Chip key={m} size="small" label={m} />)}</Box>
            </Box>
          )}
          {ex.instructions?.length > 0 && (
            <Box>
              <Typography variant="overline" color="text.secondary">Instructions</Typography>
              <Box component="ol" sx={{ pl: 3, m: 0, display: 'flex', flexDirection: 'column', gap: 1, color: 'text.secondary' }}>
                {ex.instructions.map((step, i) => <li key={i}>{step}</li>)}
              </Box>
            </Box>
          )}
          <Button variant="contained" fullWidth startIcon={<Icon name="plus" />} onClick={() => onAdd(ex.id)}>Add to routine</Button>
        </Stack>
      )}
    </Modal>
  );
}

function CustomExerciseModal({ open, onClose }) {
  const { showToast } = useUI();
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState(MUSCLE_GROUPS[0]);
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[0]);
  const [equipment, setEquipment] = useState(EQUIPMENT_LIST[0]);
  const [tracking, setTracking] = useState('weight');

  const pickEquipment = (value) => {
    setEquipment(value);
    setTracking(value === 'Resistance Band' ? 'band' : value === 'Bodyweight' || value === 'Pull-up Bar' ? 'reps' : 'weight');
  };

  const save = () => {
    if (!name.trim()) { showToast('Please enter an exercise name', 'warning'); return; }
    saveCustomExercise({
      id: 'custom-' + Date.now().toString(36),
      name: name.trim(), muscleGroup, secondaryMuscles: [], difficulty, equipment, tracking, timeBased: tracking === 'time',
      description: 'Custom exercise created by you.', instructions: []
    });
    showToast('Custom exercise added', 'success');
    setName('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create custom exercise" maxWidth={480}>
      <Stack spacing={2} sx={{ pt: 1 }}>
        <TextField id="custom-ex-name" label="Exercise name" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Weighted pull-up" fullWidth />
        <Stack direction="row" spacing={2}>
          <TextField select fullWidth label="Muscle group" value={muscleGroup} onChange={e => setMuscleGroup(e.target.value)}>
            {MUSCLE_GROUPS.map(m => <MenuItem key={m} value={m}>{m}</MenuItem>)}
          </TextField>
          <TextField select fullWidth label="Difficulty" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            {DIFFICULTIES.map(d => <MenuItem key={d} value={d}>{d}</MenuItem>)}
          </TextField>
        </Stack>
        <TextField select fullWidth label="Equipment" value={equipment} onChange={e => pickEquipment(e.target.value)}>
          {EQUIPMENT_LIST.map(e => <MenuItem key={e} value={e}>{e}</MenuItem>)}
        </TextField>
        <TextField select fullWidth label="How do you log it" value={tracking} onChange={e => setTracking(e.target.value)}>
          {TRACKING_TYPES.map(t => <MenuItem key={t.value} value={t.value}>{t.label}</MenuItem>)}
        </TextField>
        <Button variant="contained" fullWidth startIcon={<Icon name="check" />} onClick={save}>Save exercise</Button>
      </Stack>
    </Modal>
  );
}

export default function Library() {
  useData();
  const [f, setF] = useState({ muscleGroup: 'All', difficulty: 'All', equipment: 'All', search: '' });
  const [detail, setDetail] = useState(null);
  const [addTo, setAddTo] = useState(null);
  const [custom, setCustom] = useState(false);
  const set = (key) => (value) => setF(prev => ({ ...prev, [key]: value }));

  const q = f.search.toLowerCase();
  const list = getAllExercises().filter(ex => {
    if (f.muscleGroup !== 'All' && ex.muscleGroup !== f.muscleGroup) return false;
    if (f.difficulty !== 'All' && ex.difficulty !== f.difficulty) return false;
    if (f.equipment !== 'All' && ex.equipment !== f.equipment) return false;
    if (q && ![ex.name, ex.muscleGroup, ex.equipment].some(v => v.toLowerCase().includes(q))) return false;
    return true;
  });

  const Filter = ({ label, options, k }) => (
    <Box sx={{ mb: 1.5 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <FilterChips options={options} value={f[k]} onChange={set(k)} />
    </Box>
  );

  return (
    <Box id="page-library">
      <PageHeader title="Exercise library">
        <Button variant="contained" size="small" startIcon={<Icon name="plus" />} onClick={() => setCustom(true)}>Add exercise</Button>
      </PageHeader>

      <TextField fullWidth placeholder="Search" value={f.search} onChange={e => set('search')(e.target.value)} sx={{ mb: 2 }}
        slotProps={{ input: { startAdornment: <InputAdornment position="start"><Icon name="search" /></InputAdornment> }, htmlInput: { 'aria-label': 'Search exercises' } }} />
      <Filter label="Muscle group" options={MUSCLE_GROUPS} k="muscleGroup" />
      <Filter label="Difficulty" options={DIFFICULTIES} k="difficulty" />
      <Filter label="Equipment" options={EQUIPMENT_LIST} k="equipment" />

      <Grid container spacing={2} sx={{ mt: 1 }}>
        {list.length === 0 ? (
          <Grid size={12}><Empty icon="search" title="No exercises found" text="Try adjusting your filters or search term." /></Grid>
        ) : list.map(ex => (
          <Grid key={ex.id} size={{ xs: 12, sm: 6, lg: 4 }}>
            <Panel className="exercise-card" sx={{ height: '100%', display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box sx={{ width: 40, height: 40, borderRadius: 3, bgcolor: 'action.hover', display: 'grid', placeItems: 'center' }}><MuscleIcon group={ex.muscleGroup} /></Box>
                <Typography variant="h5" sx={{ flex: 1 }}>{ex.name}</Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 0.75, flexWrap: 'wrap' }}>
                <MuscleBadge group={ex.muscleGroup} />
                <Chip size="small" label={ex.difficulty} />
                {getTracking(ex) === 'time' && <Chip size="small" icon={<Icon name="timer" size={16} />} label="Time" />}
              </Box>
              <Typography variant="body2" color="text.secondary" sx={{ flex: 1 }}>{ex.equipment}</Typography>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button size="small" color="inherit" startIcon={<Icon name="eye" />} onClick={() => setDetail(ex.id)}>Details</Button>
                <Button size="small" variant="contained" startIcon={<Icon name="plus" />} onClick={() => setAddTo(ex.id)}>Add</Button>
              </Box>
            </Panel>
          </Grid>
        ))}
      </Grid>

      <ExerciseDetail exerciseId={detail} onClose={() => setDetail(null)} onAdd={(id) => { setDetail(null); setAddTo(id); }} />
      <RoutinePicker exerciseId={addTo} onClose={() => setAddTo(null)} />
      <CustomExerciseModal open={custom} onClose={() => setCustom(false)} />
    </Box>
  );
}
