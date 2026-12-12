import { useEffect, useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import Modal from './Modal.jsx';
import { parseQuickEntry } from '../lib/quickEntry.js';

// Type (or dictate with the keyboard's mic) a set like "10 reps at 20" and log it.
export default function QuickLog({ open, onClose, exercise, onLog }) {
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  useEffect(() => { if (open) { setText(''); setError(''); } }, [open]);
  const tracking = exercise ? (exercise.tracking || (exercise.timeBased ? 'time' : 'weight')) : 'weight';
  const example = tracking === 'time' ? '45 seconds' : tracking === 'reps' ? '12 reps' : '10 reps at 20';

  const submit = (e) => {
    e.preventDefault();
    const values = parseQuickEntry(text, tracking);
    if (!values) { setError(`Try something like "${example}"`); return; }
    onLog(values);
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title={exercise ? exercise.name : 'Quick log'} maxWidth={420} zIndex={1450}>
      <form onSubmit={submit}>
        <TextField autoFocus fullWidth label="Log a set" placeholder={example} value={text} onChange={e => { setText(e.target.value); setError(''); }}
          error={!!error} helperText={error || 'Use the keyboard microphone to speak it.'} slotProps={{ htmlInput: { enterKeyHint: 'done' } }} />
        <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 1 }}>It fills the next open set and ticks it.</Typography>
        <Button type="submit" variant="contained" fullWidth size="large" sx={{ mt: 2, minHeight: 52 }}>Log set</Button>
      </form>
    </Modal>
  );
}
