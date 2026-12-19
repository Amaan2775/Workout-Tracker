import { useState } from 'react';
import Box from '@mui/material/Box';
import Collapse from '@mui/material/Collapse';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import Icon from './Icon.jsx';
import { Panel } from './ui.jsx';
import { MONO } from '../theme/theme.js';
import { evaluateBadges } from '../lib/badges.js';

const GRID = { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 1, textAlign: 'center' };

function Tile({ b }) {
  return (
    <Box title={b.text} aria-label={`${b.title}, ${b.done ? 'earned' : `${b.value} of ${b.target}`}`} sx={{
      px: 0.5, py: 1, borderRadius: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.5,
      bgcolor: b.done ? 'primaryContainer.main' : 'surfaceHigh', color: b.done ? 'primaryContainer.contrastText' : 'text.secondary',
      border: '1px dashed', borderColor: b.done ? 'transparent' : 'divider'
    }}>
      <Icon name={b.icon} size={22} />
      <Typography variant="caption" sx={{ lineHeight: 1.2, fontWeight: 500, overflowWrap: 'anywhere' }}>{b.title}</Typography>
    </Box>
  );
}

export default function Badges({ sessions, bodyProgress }) {
  const [open, setOpen] = useState(false);
  const list = evaluateBadges({ sessions, bodyProgress });
  const done = list.filter(b => b.done);
  const locked = list.filter(b => !b.done);
  // Collapsed row: two earned and the next two to unlock, topped up from whichever side has more
  const nEarned = Math.min(done.length, Math.max(2, 4 - locked.length));
  const top = [...done.slice(done.length - nEarned), ...locked.slice(0, 4 - nEarned)];
  const rest = list.filter(b => !top.includes(b));

  return (
    <Panel sx={{ p: 2 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, mt: -1, mb: 0.5 }}>
        <Typography variant="h5" component="h3">Badges</Typography>
        <IconButton aria-label={open ? 'Show fewer badges' : 'Show all badges'} aria-expanded={open} onClick={() => setOpen(o => !o)} sx={{ width: 44, height: 44 }}>
          <Icon name={open ? 'chevron-up' : 'chevron-down'} size={22} />
        </IconButton>
        <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO, ml: 'auto' }}>{done.length} / {list.length} earned</Typography>
      </Box>
      <Box sx={GRID}>{top.map(b => <Tile key={b.id} b={b} />)}</Box>
      <Collapse in={open}>
        <Box sx={{ ...GRID, pt: 1 }}>{rest.map(b => <Tile key={b.id} b={b} />)}</Box>
      </Collapse>
    </Panel>
  );
}
