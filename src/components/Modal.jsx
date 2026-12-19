import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Icon from './Icon.jsx';
import { useBackClose } from '../lib/useBackClose.js';

// Dialog on desktop, full-screen sheet on phones
export default function Modal({ open, onClose, title, maxWidth = 560, zIndex, children, actions, headerAction }) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  useBackClose(open, onClose);
  return (
    <Dialog open={open} onClose={onClose} fullScreen={phone} fullWidth maxWidth={false}
      sx={zIndex ? { zIndex } : undefined}
      slotProps={{ paper: { sx: { maxWidth: phone ? '100%' : maxWidth, width: '100%', m: phone ? 0 : 2 } } }}
      aria-label={title}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1.5, px: 2, pt: { xs: 'calc(12px + env(safe-area-inset-top))', sm: 2 } }}>
        <IconButton onClick={onClose} aria-label="Back" sx={{ width: 44, height: 44, flexShrink: 0, borderRadius: '50%', bgcolor: 'action.selected', '&:hover': { bgcolor: 'action.focus' } }}>
          <Icon name="arrow-left" size={22} />
        </IconButton>
        <Box component="span" sx={{ flex: 1, minWidth: 0 }}>{title}</Box>
        {headerAction}
      </DialogTitle>
      <DialogContent sx={{ pt: '8px !important' }}>{open ? children : null}</DialogContent>
      {actions}
    </Dialog>
  );
}
