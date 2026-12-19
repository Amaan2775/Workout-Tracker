import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { generateId, saveBodyEntry } from '../lib/storage.js';
import { exportJson } from '../lib/backup.js';
import { formatDate, weightUnit } from '../lib/format.js';
import { backupDue, goalLabel, totalVolume } from '../lib/profileStats.js';
import { canSelfUpdate } from '../lib/appUpdate.js';
import NumField from '../components/NumField.jsx';
import Modal from '../components/Modal.jsx';
import Icon from '../components/Icon.jsx';
import Badges from '../components/Badges.jsx';
import { PageHeader, Panel } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';
import ProfileDetails, { EditProfile } from './Profile.jsx';
import Settings from './Settings.jsx';

function LogWeight({ onDone }) {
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
    showToast('Weight logged', 'success');
    onDone();
  };

  return (
    <Box component="form" onSubmit={submit} sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
      <NumField fullWidth center={false} label={last ? `Last: ${last.weight} ${unit}` : `Weight (${unit})`} step={0.1}
        value={value} onChange={e => setValue(e.target.value)} />
      <Button type="submit" variant="contained" size="large">Log weight</Button>
    </Box>
  );
}

// One line of the settings list
function Row({ label, value, onClick }) {
  return (
    <Box component="button" type="button" onClick={onClick} sx={{
      all: 'unset', boxSizing: 'border-box', cursor: 'pointer', width: '100%', minHeight: 52, px: 2,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2,
      borderBottomStyle: 'solid', borderBottomWidth: 1, borderColor: 'divider', '&:last-of-type': { borderBottomWidth: 0 },
      '&:focus-visible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: -2 }
    }}>
      <Typography>{label}</Typography>
      {value
        ? <Typography variant="body2" color="text.secondary">{value}</Typography>
        : <Box sx={{ display: 'flex', color: 'text.secondary' }}><Icon name="chevron-right" size={20} /></Box>}
    </Box>
  );
}

export default function Me() {
  const { profile, sessions, bodyProgress, settings } = useData();
  const { theme, toggleTheme, showToast } = useUI();
  const [sheet, setSheet] = useState(null); // 'weight' | 'edit' | 'details' | 'settings'
  const close = () => setSheet(null);
  const unit = weightUnit(settings);
  const last = bodyProgress[bodyProgress.length - 1];
  const target = profile.weeklyTarget || 3;
  const volume = totalVolume(sessions);
  // Large totals read better in tonnes
  const lifted = unit === 'kg' && volume >= 10000 ? `${Math.round(volume / 1000)} t` : `${volume.toLocaleString()} ${unit}`;
  const backup = () => exportJson().then(() => showToast('Backup ready', 'success'), () => {});
  const every = { 1: 'Daily', 7: 'Weekly', 30: 'Monthly' }[settings.autoBackupDays || 7];

  return (
    <Box id="page-me">
      <PageHeader title="Me">
        <Button variant="contained" startIcon={<Icon name="plus" />} sx={{ minHeight: 44 }} onClick={() => setSheet('weight')}>Log weight</Button>
      </PageHeader>

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
        {backupDue(profile, sessions) && (
          <Alert severity="warning" variant="outlined" sx={{ bgcolor: 'background.paper', alignItems: 'center' }}
            action={<Button color="inherit" size="small" sx={{ whiteSpace: 'nowrap' }} onClick={backup}>Back up</Button>}>
            {profile.lastBackupAt ? `Last backup was ${formatDate(profile.lastBackupAt)}.` : 'No backup yet.'} Your data lives only on this device.
          </Alert>
        )}

        <Panel sx={{ p: 2, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1.5 }}>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h4" component="h2" noWrap>{profile.name || 'Your profile'}</Typography>
            <Typography variant="body2" color="text.secondary">Goal: {goalLabel(profile.goal)} · {target} {target === 1 ? 'session' : 'sessions'} per week</Typography>
          </Box>
          <IconButton aria-label="Edit profile" onClick={() => setSheet('edit')} sx={{ width: 48, height: 48, flexShrink: 0, bgcolor: 'surfaceHigh', border: 1, borderColor: 'divider' }}>
            <Icon name="pencil" size={20} />
          </IconButton>
        </Panel>

        <Box component="section" aria-label="Totals" sx={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 1 }}>
          {[['Weight', last ? `${last.weight} ${unit}` : '-'], ['Workouts', sessions.length], ['Total lifted', lifted]].map(([label, value]) => (
            <Panel key={label} sx={{ p: 1.5 }}>
              <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{label}</Typography>
              <Typography noWrap sx={{ fontFamily: MONO, fontWeight: 600 }}>{value}</Typography>
            </Panel>
          ))}
        </Box>

        <Badges sessions={sessions} bodyProgress={bodyProgress} />

        <Panel sx={{ p: 0, overflow: 'hidden' }} aria-label="Settings">
          <Row label="Theme (light / dark)" value={theme === 'oat' ? 'Light' : 'Dark'} onClick={toggleTheme} />
          <Row label="Body and stats" onClick={() => setSheet('details')} />
          <Row label="Units" value={unit === 'kg' ? 'kg / cm' : 'lbs / inches'} onClick={() => setSheet('settings')} />
          <Row label="Rest timer default" value={settings.enableRestTimer === false ? 'Off' : `${settings.defaultRest || 60} s`} onClick={() => setSheet('settings')} />
          {canSelfUpdate() && <Row label="Automatic local backup" value={settings.autoBackup ? every : 'Off'} onClick={() => setSheet('settings')} />}
          <Row label="AI key, export and import" onClick={() => setSheet('settings')} />
        </Panel>
      </Box>

      <Modal open={sheet === 'weight'} onClose={close} title="Log weight" maxWidth={400}><LogWeight onDone={close} /></Modal>
      <Modal open={sheet === 'details'} onClose={close} title="Body and stats" maxWidth={600}><ProfileDetails /></Modal>
      <Modal open={sheet === 'settings'} onClose={close} title="Settings" maxWidth={640}><Settings embedded /></Modal>
      <EditProfile open={sheet === 'edit'} onClose={close} profile={profile} units={settings.units || 'metric'} lastWeight={last ? last.weight : null} />
    </Box>
  );
}
