import { useState } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import { useUI } from '../context/UIContext.jsx';
import { DIFFICULTIES, EQUIPMENT_LIST, MUSCLE_GROUPS, TRACKING_TYPES } from '../data/exerciseLibrary.js';
import { saveCustomExercise } from '../lib/storage.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';

export default function CustomExerciseModal({ open, onClose, zIndex }) {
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
    <Modal open={open} onClose={onClose} title="Create exercise" maxWidth={480} zIndex={zIndex}>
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
