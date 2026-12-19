import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { buildPlan, hasAiKey } from '../lib/ai.js';
import { getExerciseById } from '../data/exerciseLibrary.js';
import { saveRoutine } from '../lib/storage.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import { Panel } from './ui.jsx';

const GOALS = ['Build muscle', 'Get stronger', 'Lose fat', 'General fitness', 'Build endurance'];
const GEAR = ['No equipment', 'Resistance bands', 'Dumbbells', 'Full gym'];

// Ask the AI for routines, preview them, then save the ones the user wants
export default function AiPlan({ open, onClose }) {
  const { settings, profile } = useData();
  const { showToast, setPage } = useUI();
  const [goal, setGoal] = useState(GOALS[0]);
  const [days, setDays] = useState(profile.weeklyTarget || 3);
  const [minutes, setMinutes] = useState(45);
  const [equipment, setEquipment] = useState(GEAR[0]);
  const [notes, setNotes] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [plan, setPlan] = useState(null);

  const close = () => { setPlan(null); setError(''); onClose(); };

  const make = async () => {
    setBusy(true); setError('');
    try { setPlan(await buildPlan({ goal, days, minutes, equipment, notes })); }
    catch (e) { setError(e.message); }
    setBusy(false);
  };

  const save = () => {
    plan.forEach(saveRoutine);
    showToast(`Saved ${plan.length} ${plan.length === 1 ? 'routine' : 'routines'}`, 'success');
    close();
  };

  return (
    <Modal open={open} onClose={close} title="Build a plan with AI" maxWidth={560}>
      {!hasAiKey(settings) ? (
        <Stack spacing={2}>
          <Typography color="text.secondary">Add your own API key in Settings to use this.</Typography>
          <Button variant="contained" onClick={() => { close(); setPage('me'); }}>Open settings</Button>
        </Stack>
      ) : plan ? (
        <Stack spacing={1.5}>
          {plan.map(r => (
            <Panel key={r.id} sx={{ bgcolor: 'surfaceHigh', p: 1.5 }}>
              <Typography variant="h5">{r.name}</Typography>
              {r.exercises.map((x, i) => {
                const ex = getExerciseById(x.exerciseId);
                return (
                  <Box key={i} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1, py: 0.25 }}>
                    <Typography variant="body2">{ex ? ex.name : x.exerciseId}</Typography>
                    <Typography variant="body2" color="text.secondary">{x.sets} x {x.reps != null ? x.reps : `${x.duration}s`}</Typography>
                  </Box>
                );
              })}
            </Panel>
          ))}
          <Typography variant="caption" color="text.secondary">Written by AI. Check it suits you, and edit any routine after saving.</Typography>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <Button color="inherit" sx={{ flex: 1 }} onClick={() => setPlan(null)}>Try again</Button>
            <Button variant="contained" sx={{ flex: 2 }} onClick={save}>Save routines</Button>
          </Box>
        </Stack>
      ) : (
        <Stack spacing={2}>
          <TextField select label="Goal" value={goal} onChange={e => setGoal(e.target.value)}>{GOALS.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}</TextField>
          <TextField select label="Equipment" value={equipment} onChange={e => setEquipment(e.target.value)}>{GEAR.map(g => <MenuItem key={g} value={g}>{g}</MenuItem>)}</TextField>
          <Box sx={{ display: 'flex', gap: 1.5 }}>
            <TextField select label="Days per week" value={days} onChange={e => setDays(Number(e.target.value))} sx={{ flex: 1 }}>
              {[1, 2, 3, 4, 5, 6].map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
            </TextField>
            <TextField select label="Minutes" value={minutes} onChange={e => setMinutes(Number(e.target.value))} sx={{ flex: 1 }}>
              {[15, 30, 45, 60, 90].map(n => <MenuItem key={n} value={n}>{n}</MenuItem>)}
            </TextField>
          </Box>
          <TextField label="Anything else (optional)" placeholder="Sore knees, no jumping" value={notes} onChange={e => setNotes(e.target.value)} />
          <Typography variant="caption" color="text.secondary">Your answers are sent to Anthropic using your own API key. Your workout history is not sent.</Typography>
          {error && <Typography variant="body2" color="error">{error}</Typography>}
          <Button variant="contained" size="large" disabled={busy} startIcon={<Icon name="sparkles" />} sx={{ minHeight: 52 }} onClick={make}>
            {busy ? 'Building' : 'Build plan'}
          </Button>
        </Stack>
      )}
    </Modal>
  );
}
