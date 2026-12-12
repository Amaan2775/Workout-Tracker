import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import Modal from './Modal.jsx';
import NumField from './NumField.jsx';
import { platesPerSide } from '../lib/quickEntry.js';
import { MONO } from '../theme/theme.js';

const KG = { bar: 20, plates: [25, 20, 15, 10, 5, 2.5, 1.25] };
const LBS = { bar: 45, plates: [45, 35, 25, 10, 5, 2.5] };

// Which plates go on each side of the bar for a target weight
export default function PlateCalc({ open, onClose, unit, initial }) {
  const preset = unit === 'lbs' ? LBS : KG;
  const [total, setTotal] = useState('');
  const [bar, setBar] = useState(preset.bar);
  useEffect(() => { if (open) { setTotal(initial || ''); setBar(preset.bar); } }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  const t = parseFloat(total) || 0;
  const { plates, left } = platesPerSide(t, parseFloat(bar) || 0, preset.plates);

  return (
    <Modal open={open} onClose={onClose} title="Plate calculator" maxWidth={420} zIndex={1450}>
      <Box sx={{ display: 'flex', gap: 2, mb: 2 }}>
        <NumField fullWidth center={false} label={`Total (${unit})`} step={0.5} value={total} onChange={e => setTotal(e.target.value)} />
        <NumField fullWidth center={false} label={`Bar (${unit})`} step={0.5} value={bar} onChange={e => setBar(e.target.value)} />
      </Box>
      {t > 0 && t <= (parseFloat(bar) || 0) && <Typography color="text.secondary">Just the bar.</Typography>}
      {plates.length > 0 && (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>On each side</Typography>
          <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', alignItems: 'center' }}>
            {plates.map((p, i) => (
              <Box key={i} sx={{
                minWidth: 48, height: 24 + p * 1.4, px: 1, borderRadius: 1.5, display: 'grid', placeItems: 'center',
                bgcolor: 'primary.main', color: 'primary.contrastText', fontFamily: MONO, fontWeight: 700, fontSize: 14
              }}>{p}</Box>
            ))}
          </Box>
        </>
      )}
      {left > 0 && <Typography variant="body2" color="warning.main" sx={{ mt: 1.5 }}>{left} {unit} per side cannot be made with these plates.</Typography>}
    </Modal>
  );
}
