import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Icon from './Icon.jsx';
import { Panel } from './ui.jsx';
import { MONO } from '../theme/theme.js';
import { evaluateBadges } from '../lib/badges.js';

export default function Badges({ sessions, bodyProgress }) {
  const list = evaluateBadges({ sessions, bodyProgress });
  const earned = list.filter(b => b.done).length;
  return (
    <Panel title={`Badges  ${earned} of ${list.length}`}>
      <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 2 }}>
        {list.map(b => (
          <Box key={b.id} title={b.text} sx={{ textAlign: 'center', opacity: b.done ? 1 : 0.6 }}>
            <Box sx={{
              width: 56, height: 56, mx: 'auto', borderRadius: '50%', display: 'grid', placeItems: 'center',
              bgcolor: b.done ? 'primary.main' : 'transparent', color: b.done ? 'primary.contrastText' : 'text.secondary',
              border: 1, borderColor: b.done ? 'primary.main' : 'divider'
            }}>
              <Icon name={b.icon} size={26} />
            </Box>
            <Typography variant="body2" sx={{ fontWeight: 600, mt: 0.75, lineHeight: 1.25 }}>{b.title}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>
              {b.done ? 'Earned' : `${b.value} / ${b.target}`}
            </Typography>
          </Box>
        ))}
      </Box>
    </Panel>
  );
}
