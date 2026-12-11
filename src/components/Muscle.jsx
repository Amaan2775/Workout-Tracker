import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Icon from './Icon.jsx';
import { muscleIcon } from '../data/exerciseLibrary.js';

export function MuscleDot({ group }) {
  return <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', flexShrink: 0, bgcolor: `var(--m-${String(group || '').toLowerCase()}, currentColor)` }} />;
}

// Small colored dot + label; the dot is the only categorical color in the UI
export function MuscleBadge({ group }) {
  return <Chip size="small" variant="outlined" icon={<MuscleDot group={group} />} label={group} sx={{ '& .MuiChip-icon': { ml: 1, mr: -0.5 } }} />;
}

export function MuscleIcon({ group, size = 20, sx }) {
  return <Icon name={muscleIcon(group)} size={size} sx={{ color: 'text.secondary', ...sx }} />;
}
