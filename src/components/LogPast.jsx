import { useState } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { startWorkout } from '../lib/startWorkout.js';
import Modal from './Modal.jsx';
import Icon from './Icon.jsx';

const pad = (n) => String(n).padStart(2, '0');
const dayValue = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// Pick a day and a routine, then log sets for a workout that already happened
export default function LogPast({ open, onClose }) {
  const ui = useUI();
  const { routines } = useData();
  const today = dayValue(new Date());
  const [day, setDay] = useState(dayValue(new Date(Date.now() - 86400000)));
  const [routineId, setRoutineId] = useState('');

  const go = () => {
    const [y, m, d] = day.split('-').map(Number);
    // Today keeps the current time; earlier days are logged at noon
    const date = day === today ? new Date() : new Date(y, m - 1, d, 12, 0, 0);
    onClose();
    startWorkout(ui, routines.find(r => r.id === routineId) || null, { date });
  };

  return (
    <Modal open={open} onClose={onClose} title="Log a past workout" maxWidth={420}>
      <Stack spacing={2.5}>
        <Typography color="text.secondary">Enter what you did on an earlier day. Sets start unticked, tick each one you did.</Typography>
        <TextField label="Date" type="date" value={day} onChange={e => setDay(e.target.value)}
          slotProps={{ inputLabel: { shrink: true }, htmlInput: { max: today } }} />
        <TextField select label="Routine" value={routineId} onChange={e => setRoutineId(e.target.value)}>
          <MenuItem value="">Empty workout</MenuItem>
          {routines.map(r => <MenuItem key={r.id} value={r.id}>{r.name}</MenuItem>)}
        </TextField>
        <Button variant="contained" size="large" disabled={!day || day > today} startIcon={<Icon name="calendar" />}
          sx={{ minHeight: 52 }} onClick={go}>Start logging</Button>
      </Stack>
    </Modal>
  );
}
