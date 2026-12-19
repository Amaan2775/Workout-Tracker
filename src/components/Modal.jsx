import Box from '@mui/material/Box';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import IconButton from '@mui/material/IconButton';
import useMediaQuery from '@mui/material/useMediaQuery';
import { useTheme } from '@mui/material/styles';
import Icon from './Icon.jsx';

// Dialog on desktop, full-screen sheet on phones
export default function Modal({ open, onClose, title, maxWidth = 560, zIndex, children, actions, headerAction }) {
  const theme = useTheme();
  const phone = useMediaQuery(theme.breakpoints.down('sm'));
  return (
    <Dialog open={open} onClose={onClose} fullScreen={phone} fullWidth maxWidth={false}
      sx={zIndex ? { zIndex } : undefined}
      slotProps={{ paper: { sx: { maxWidth: phone ? '100%' : maxWidth, width: '100%', m: phone ? 0 : 2 } } }}
      aria-label={title}>
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', pr: 1.5 }}>
        <Box component="span" sx={{ flex: 1, minWidth: 0 }}>{title}</Box>
        {headerAction}
        <IconButton onClick={onClose} aria-label="Close"><Icon name="x" /></IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: '8px !important' }}>{open ? children : null}</DialogContent>
      {actions}
    </Dialog>
  );
}
