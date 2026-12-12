import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { generateId, saveBodyEntry } from '../lib/storage.js';
import { weightUnit } from '../lib/format.js';
import NumField from '../components/NumField.jsx';
import { PageHeader, Panel } from '../components/ui.jsx';
import Badges from '../components/Badges.jsx';
import Profile from './Profile.jsx';
import Settings from './Settings.jsx';

function BadgesPanel() {
  const { sessions, bodyProgress } = useData();
  return <Box sx={{ mt: 2 }}><Badges sessions={sessions} bodyProgress={bodyProgress} /></Box>;
}

function LogWeight() {
  const { bodyProgress, settings } = useData();
  const { showToast } = useUI();
  const unit = weightUnit(settings);
  const last = bodyProgress[bodyProgress.length - 1];
  const [value, setValue] = useState('');

  const submit = (e) => {
    e.preventDefault();
    const weight = parseFloat(value);
    if (isNaN(weight) || weight <= 0) { showToast('Enter your weight', 'warning'); return; }
    saveBodyEntry({ id: generateId(), date: new Date().toISOString(), weight, bodyFat: null, bmi: null, notes: '', measurements: {} });
    setValue('');
    showToast('Weight logged', 'success');
  };

  return (
    <Panel title="Log weight" sx={{ mb: 2 }}>
      <Box component="form" onSubmit={submit} sx={{ display: 'flex', gap: 1.5, alignItems: 'center' }}>
        <NumField fullWidth center={false} label={last ? `Last: ${last.weight} ${unit}` : `Weight (${unit})`} step={0.1}
          value={value} onChange={e => setValue(e.target.value)} />
        <Button type="submit" variant="contained" sx={{ minHeight: 48, minWidth: 96 }}>Log</Button>
      </Box>
    </Panel>
  );
}

export default function Me() {
  return (
    <Box id="page-me">
      <PageHeader title="Me" subtitle="Stored on this device only" />
      <LogWeight />
      <Profile embedded />
      <BadgesPanel />
      <Box sx={{ mt: 3 }}><Settings embedded /></Box>
    </Box>
  );
}
