import { useState } from 'react';
import Button from '@mui/material/Button';
import Icon from './Icon.jsx';
import { useUI } from '../context/UIContext.jsx';
import { makeCard, shareImage } from '../lib/shareCard.js';

// buildCard returns { kicker, title, stats } for the card to draw
export default function ShareButton({ buildCard, filename = 'workout.png', children = 'Share', ...rest }) {
  const { showToast } = useUI();
  const [busy, setBusy] = useState(false);

  const go = async () => {
    setBusy(true);
    try {
      const blob = await makeCard(buildCard());
      const result = await shareImage(blob, filename);
      if (result === 'saved') showToast('Image saved', 'success');
    } catch (e) {
      // closing the share sheet rejects with AbortError / "Share canceled": not an error
      if (!/abort|cancel/i.test(`${e && e.name} ${e && e.message}`)) showToast('Could not share', 'error');
    } finally { setBusy(false); }
  };

  return <Button startIcon={<Icon name="share" />} onClick={go} disabled={busy} {...rest}>{children}</Button>;
}
