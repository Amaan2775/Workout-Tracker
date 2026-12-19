import { useRef, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import InputBase from '@mui/material/InputBase';
import Icon from './Icon.jsx';

const EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
const still = { '@media (prefers-reduced-motion: reduce)': { transition: 'none' } };

// A round search button that widens into a search field. Closing it clears the text.
export default function ExpandingSearch({ value, onChange, label = 'Search', onOpen, children }) {
  const [open, setOpen] = useState(!!value);
  const input = useRef(null);

  const expand = () => {
    setOpen(true);
    if (onOpen) onOpen();
    input.current.focus(); // inside the tap, so phones show the keyboard
  };
  const close = () => { onChange(''); setOpen(false); };

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', minWidth: 0 }}>
      <Box sx={{
        display: 'flex', alignItems: 'center', flexShrink: 0, height: 48, width: open ? '100%' : 48, overflow: 'hidden', boxSizing: 'border-box',
        borderRadius: 999, border: 1, borderColor: 'divider', bgcolor: 'surfaceHigh',
        transition: `width 380ms ${EASE}`, ...still
      }}>
        <IconButton aria-label={label} aria-expanded={open} onClick={expand} sx={{ width: 46, height: 46, flexShrink: 0 }}>
          <Icon name="search" />
        </IconButton>
        <InputBase inputRef={input} value={value} onChange={e => onChange(e.target.value)} placeholder="Search"
          inputProps={{ 'aria-label': label, tabIndex: open ? 0 : -1 }} sx={{ flex: 1, minWidth: 0 }} />
        {open && <IconButton aria-label="Close search" onClick={close} sx={{ flexShrink: 0, mr: 0.5 }}><Icon name="x" size={18} /></IconButton>}
      </Box>
      {/* Whatever shares the row (filter chips) makes room while searching */}
      {children && (
        <Box sx={{
          flex: '1 1 0', minWidth: 0, overflow: 'hidden', ml: open ? 0 : 1, opacity: open ? 0 : 1, visibility: open ? 'hidden' : 'visible',
          transition: `opacity 200ms ${EASE}, margin-left 380ms ${EASE}, visibility 200ms`, ...still
        }}>
          {children}
        </Box>
      )}
    </Box>
  );
}
