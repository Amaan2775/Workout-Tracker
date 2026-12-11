import { useEffect, useLayoutEffect, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { completeOnboarding } from '../lib/storage.js';
import { formatMinSec } from '../lib/format.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import { MONO } from '../theme/theme.js';

const SEVERITY = { success: 'success', error: 'error', info: 'info', warning: 'warning' };

export function Toasts() {
  const { toasts } = useUI();
  return (
    <Stack spacing={1} aria-live="polite" sx={{
      position: 'fixed', zIndex: 1500, top: 'calc(12px + env(safe-area-inset-top))', right: 12, left: { xs: 12, sm: 'auto' }, pointerEvents: 'none'
    }}>
      {toasts.filter(t => !t.removing).map(t => (
        <Alert key={t.id} severity={SEVERITY[t.type] || 'info'} variant="filled" sx={{ pointerEvents: 'auto', borderRadius: 3, boxShadow: 3 }}>
          {t.message}
        </Alert>
      ))}
    </Stack>
  );
}

export function ConfirmDialog() {
  const { confirmCfg, closeConfirm } = useUI();
  const cfg = confirmCfg;
  return (
    <Dialog open={!!cfg} onClose={closeConfirm} sx={{ zIndex: 1600 }} maxWidth="xs" fullWidth role="alertdialog">
      {cfg && (
        <>
          <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Icon name={cfg.danger ? 'triangle-alert' : 'circle-help'} size={26} />
            {cfg.title}
          </DialogTitle>
          <DialogContent><Typography color="text.secondary">{cfg.message}</Typography></DialogContent>
          <DialogActions sx={{ p: 2, pt: 0 }}>
            <Button onClick={closeConfirm} color="inherit">Cancel</Button>
            <Button variant="contained" color={cfg.danger ? 'error' : 'primary'}
              onClick={() => { closeConfirm(); cfg.onConfirm && cfg.onConfirm(); }}>
              {cfg.confirmText}
            </Button>
          </DialogActions>
        </>
      )}
    </Dialog>
  );
}

export function RestTimerOverlay() {
  const { rest, skipRestTimer, addRestTime } = useUI();
  const pct = rest.total ? (rest.remaining / rest.total) * 100 : 0;
  return (
    <Dialog open={rest.active} fullScreen sx={{ zIndex: 1550 }} slotProps={{ paper: { sx: { bgcolor: 'background.default', alignItems: 'center', justifyContent: 'center', gap: 4 } } }}
      aria-label="Rest timer">
      <Box className="rest-timer-overlay active" role="timer" sx={{ position: 'relative', display: 'inline-flex' }}>
        <CircularProgress variant="determinate" value={100} size={240} thickness={2.5} sx={{ color: 'divider', position: 'absolute' }} />
        <CircularProgress variant="determinate" value={pct} size={240} thickness={2.5} />
        <Box sx={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', textAlign: 'center' }}>
          <Box>
            <Typography sx={{ fontFamily: MONO, fontSize: 52, fontWeight: 500, lineHeight: 1 }}>{formatMinSec(rest.remaining)}</Typography>
            <Typography color="text.secondary" sx={{ mt: 1 }}>Rest time</Typography>
          </Box>
        </Box>
      </Box>
      <Stack direction="row" spacing={2}>
        <Button variant="outlined" color="inherit" startIcon={<Icon name="skip-forward" />} onClick={skipRestTimer}>Skip</Button>
        <Button variant="contained" startIcon={<Icon name="plus" />} onClick={() => addRestTime(15)}>+15s</Button>
      </Stack>
    </Dialog>
  );
}

const STEPS = [
  { page: 'workouts', text: 'Create your first routine here' },
  { page: 'library', text: 'Browse the library and add exercises to routines' },
  { page: 'progress', text: 'Track progress and personal records here' }
];

export function Onboarding() {
  const data = useData();
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useState(null);

  const visible = !data.onboardingComplete && window.innerWidth > 900 && idx < STEPS.length;

  useLayoutEffect(() => {
    if (!visible) return;
    const el = document.querySelector(`.sidebar-nav-item[data-page="${STEPS[idx].page}"]`);
    if (!el) { setIdx(i => i + 1); return; }
    const r = el.getBoundingClientRect();
    setPos({ top: r.top + window.scrollY - 10, left: r.right + 16 });
  }, [visible, idx]);

  // Finished or skipped → remember it
  useEffect(() => {
    if (!data.onboardingComplete && idx >= STEPS.length) completeOnboarding();
  }, [idx, data.onboardingComplete]);

  if (!visible || !pos) return null;
  return (
    <Paper elevation={6} sx={{ position: 'absolute', zIndex: 1400, top: pos.top, left: pos.left, p: 2, width: 260, borderRadius: 4 }}>
      <Typography sx={{ mb: 1.5 }}>{STEPS[idx].text}</Typography>
      <Stack direction="row" spacing={1} sx={{ justifyContent: 'flex-end' }}>
        <Button size="small" color="inherit" onClick={() => completeOnboarding()}>Skip</Button>
        <Button size="small" variant="contained" onClick={() => setIdx(idx + 1)}>
          {idx < STEPS.length - 1 ? 'Next' : 'Done'}
        </Button>
      </Stack>
    </Paper>
  );
}

export { Modal };
