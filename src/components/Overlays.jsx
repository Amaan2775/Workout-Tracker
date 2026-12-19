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
import { useBackClose } from '../lib/useBackClose.js';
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
  useBackClose(!!cfg, closeConfirm);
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

// Slim rest bar pinned to the bottom. Does not block the screen.
export function RestTimerOverlay() {
  const { rest, skipRestTimer, addRestTime } = useUI();
  const [picked, setPicked] = useState(null);
  useEffect(() => { setPicked(null); }, [rest.id]);
  if (!rest.active) return null;
  const pct = rest.total ? (rest.remaining / rest.total) * 100 : 0;
  return (
    <Box role="timer" aria-label="Rest timer" sx={{
      position: 'fixed', zIndex: 1300, left: { xs: 0, md: 268 }, right: { xs: 0, md: 12 }, mx: 'auto', maxWidth: { md: 560 },
      bottom: { xs: 0, md: 12 }, borderRadius: { xs: 0, md: 4 }, overflow: 'hidden', pb: { xs: 'env(safe-area-inset-bottom)', md: 0 },
      bgcolor: 'background.paper', borderStyle: 'solid', borderWidth: { xs: '1px 0 0', md: '1px' }, borderColor: 'divider'
    }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, pl: 2, pr: 1, py: 1 }}>
        <Typography color="text.secondary" sx={{ fontSize: 14 }}>Rest</Typography>
        <Typography sx={{ fontFamily: MONO, fontSize: 28, fontWeight: 500, flex: 1 }}>{formatMinSec(rest.remaining)}</Typography>
        <Button color="inherit" onClick={() => addRestTime(15)} sx={{ minHeight: 44 }}>+15s</Button>
        <Button variant="contained" onClick={skipRestTimer} sx={{ minHeight: 44 }}>Skip</Button>
      </Box>
      {rest.onEffort && (
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, px: 2, pb: 1.25 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mr: 0.5 }}>How was it</Typography>
          {[[1, 'Easy'], [2, 'Good'], [3, 'Hard']].map(([v, label]) => (
            <Button key={v} size="small" variant={picked === v ? 'contained' : 'outlined'} color={picked === v ? 'primary' : 'inherit'}
              sx={{ minHeight: 36, minWidth: 64 }} onClick={() => { setPicked(v); rest.onEffort(v); }}>{label}</Button>
          ))}
        </Box>
      )}
      <Box sx={{ height: 4, bgcolor: 'action.hover' }}>
        <Box sx={{ height: '100%', width: `${pct}%`, bgcolor: 'primary.main', transition: 'width 1s linear' }} />
      </Box>
    </Box>
  );
}
