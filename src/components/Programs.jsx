import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { getSettings, updateSettings } from '../lib/storage.js';
import { startWorkout, startFromStarter } from '../lib/startWorkout.js';
import { PROGRAMS, programProgress, programRoutine } from '../data/programs.js';
import { READY_MADE, MOBILITY_ROUTINES } from '../data/starterRoutines.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import { Panel } from './ui.jsx';
import { MONO } from '../theme/theme.js';

// Next workout of the active program, or null
export function useProgram() {
  const { sessions, settings } = useData();
  const p = programProgress(settings.activeProgram, sessions);
  if (!p) return null;
  return { ...p, routine: p.finished ? null : programRoutine(p.program, p.week, p.day, getSettings().defaultRest) };
}

export function startProgram(id) {
  updateSettings({ activeProgram: { id, startedAt: new Date().toISOString() } });
}

export function stopProgram() {
  updateSettings({ activeProgram: null });
}

// Card at the top of Routines: the running program, or a way to pick one
export function ProgramCard() {
  const ui = useUI();
  const prog = useProgram();
  const [open, setOpen] = useState(false);

  const stop = () => ui.showConfirm('Stop program', 'Your logged workouts stay. Progress in this program is cleared.',
    () => { stopProgram(); ui.showToast('Program stopped', 'success'); }, 'Stop program', true);

  return (
    <>
      {prog ? (
        <Panel id="program-card" sx={{ bgcolor: 'surfaceHigh', mb: 2 }}>
          <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>
            {prog.finished ? 'Program complete' : `Week ${prog.week} of ${prog.program.weeks} · Day ${prog.day} of ${prog.program.days.length}`}
          </Typography>
          <Typography variant="h4" component="h2" sx={{ mt: 0.5 }}>{prog.program.name}</Typography>
          <LinearProgress variant="determinate" value={(prog.doneCount / prog.total) * 100} sx={{ my: 1.5, height: 8, borderRadius: 4 }} />
          <Typography variant="body2" color="text.secondary">{prog.doneCount} of {prog.total} workouts done</Typography>
          <Box sx={{ display: 'flex', gap: 1, mt: 2 }}>
            {prog.finished
              ? <Button variant="contained" fullWidth onClick={() => setOpen(true)}>Pick next program</Button>
              : <Button variant="contained" fullWidth startIcon={<Icon name="play" />} sx={{ minHeight: 48 }}
                  onClick={() => startWorkout(ui, prog.routine)}>Start {prog.routine.name}</Button>}
            <Button color="inherit" sx={{ color: 'text.secondary' }} onClick={stop}>Stop</Button>
          </Box>
        </Panel>
      ) : (
        <Panel sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 2 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography sx={{ fontWeight: 600 }}>Follow a program</Typography>
            <Typography variant="body2" color="text.secondary">A plan that adds a little each week.</Typography>
          </Box>
          <Button id="programs-open" variant="outlined" onClick={() => setOpen(true)}>Browse</Button>
        </Panel>
      )}
      <ProgramPicker open={open} onClose={() => setOpen(false)} />
    </>
  );
}

function ProgramPicker({ open, onClose }) {
  const { showToast } = useUI();
  return (
    <Modal open={open} onClose={onClose} title="Programs" maxWidth={560}>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        {PROGRAMS.map(p => (
          <Panel key={p.id} sx={{ p: 2 }}>
            <Typography variant="h5">{p.name}</Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>{p.blurb}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO, display: 'block', mt: 1 }}>
              {p.weeks} weeks · {p.days.length} workouts a week · {p.days.map(d => d.name).join(', ')}
            </Typography>
            <Button variant="contained" sx={{ mt: 1.5 }} onClick={() => { startProgram(p.id); showToast('Program started', 'success'); onClose(); }}>Start program</Button>
          </Panel>
        ))}
      </Box>
    </Modal>
  );
}

// Ready-made routines, including rest-day stretching
export function ReadyMadeSheet({ open, onClose }) {
  const ui = useUI();
  const go = (r) => { onClose(); startFromStarter(ui, r); };
  const row = (r) => (
    <Panel key={r.id} sx={{ display: 'flex', alignItems: 'center', gap: 2, p: 2 }}>
      <Box sx={{ flex: 1, minWidth: 0 }}>
        <Typography sx={{ fontWeight: 600 }}>{r.name}</Typography>
        <Typography variant="body2" color="text.secondary">{r.blurb} · {r.minutes} min</Typography>
      </Box>
      <Button variant="outlined" onClick={() => go(r)}>Start</Button>
    </Panel>
  );
  const strength = READY_MADE.filter(r => !MOBILITY_ROUTINES.includes(r));
  return (
    <Modal open={open} onClose={onClose} title="Ready-made routines" maxWidth={560}>
      <Box sx={{ display: 'grid', gap: 1.5 }}>
        <Typography variant="h5" component="h3">Strength</Typography>
        {strength.map(row)}
        <Typography variant="h5" component="h3" sx={{ mt: 1 }}>Stretching and mobility</Typography>
        {MOBILITY_ROUTINES.map(row)}
      </Box>
    </Modal>
  );
}
