import { useState } from 'react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { hasAiKey, weeklyInsight } from '../lib/ai.js';
import { updateSettings } from '../lib/storage.js';
import Icon from './Icon.jsx';
import { Panel } from './ui.jsx';

// Short AI review of the last weeks. Needs the user's own API key (Me, Settings).
export default function AiInsight() {
  const { settings } = useData();
  const { setPage } = useUI();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const saved = settings.aiInsight;

  const run = async () => {
    setBusy(true); setError('');
    try { updateSettings({ aiInsight: { text: await weeklyInsight(), at: Date.now() } }); }
    catch (e) { setError(e.message); }
    setBusy(false);
  };

  return (
    <Panel title="Weekly review" sx={{ mt: 2 }}>
      {saved && <Typography sx={{ mb: 1.5 }}>{saved.text}</Typography>}
      {saved && <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mb: 1.5 }}>Written {new Date(saved.at).toLocaleDateString()} by AI. It can be wrong.</Typography>}
      {!hasAiKey(settings) ? (
        <>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1.5 }}>Add your own API key to get a short AI review of your training. A summary of your recent workouts is sent to Anthropic when you ask.</Typography>
          <Button variant="outlined" onClick={() => setPage('me')}>Open settings</Button>
        </>
      ) : (
        <Button variant="outlined" startIcon={<Icon name="sparkles" />} disabled={busy} onClick={run}>
          {busy ? 'Writing' : saved ? 'Write a new review' : 'Review my week'}
        </Button>
      )}
      {error && <Typography variant="body2" color="error" sx={{ mt: 1 }}>{error}</Typography>}
    </Panel>
  );
}
