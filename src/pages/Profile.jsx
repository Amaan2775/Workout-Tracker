import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import Stack from '@mui/material/Stack';
import TextField from '@mui/material/TextField';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { generateId, saveBodyEntry, updateProfile } from '../lib/storage.js';
import { calculateLongestStreak, calculateStreak, getThisWeekSessions } from '../lib/stats.js';
import {
  GOALS, bmiCategory, calcBmi, favoriteMuscle, firstSessionDate, totalPRs, totalVolume
} from '../lib/profileStats.js';
import { formatDate, formatDuration, weightUnit } from '../lib/format.js';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import NumField from '../components/NumField.jsx';
import { Panel } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';

const cmToFtIn = (cm) => {
  if (!cm) return { ft: '', inch: '' };
  const totalIn = Math.round(cm / 2.54);
  return { ft: Math.floor(totalIn / 12), inch: totalIn % 12 };
};

export const heightLabel = (cm, heightUnit) => {
  if (!cm) return '';
  if (heightUnit === 'ft') { const { ft, inch } = cmToFtIn(cm); return `${ft}'${inch}"`; }
  return `${Math.round(cm)} cm`;
};

export function EditProfile({ open, onClose, profile, units, lastWeight }) {
  const { showToast } = useUI();
  const unit = weightUnit({ units });
  const [form, setForm] = useState(null);

  // Load the saved values each time the dialog opens
  if (open && form === null) {
    setForm({
      name: profile.name, goal: profile.goal, weeklyTarget: profile.weeklyTarget,
      heightUnit: profile.heightUnit || 'cm',
      cm: profile.heightCm ? Math.round(profile.heightCm) : '',
      ...Object.fromEntries(Object.entries(cmToFtIn(profile.heightCm)).map(([k, v]) => [k, v])),
      birthYear: profile.birthYear ?? '', targetWeight: profile.targetWeight ?? '',
      currentWeight: lastWeight ?? ''
    });
  }
  if (!open && form !== null) setForm(null);
  if (!form) return null;

  const field = (k) => ({ value: form[k], onChange: e => setForm(f => ({ ...f, [k]: e.target.value })) });

  const save = () => {
    const year = parseInt(form.birthYear, 10);
    let heightCm = null;
    if (form.heightUnit === 'ft') {
      const totalIn = (parseFloat(form.ft) || 0) * 12 + (parseFloat(form.inch) || 0);
      heightCm = totalIn > 0 ? totalIn * 2.54 : null;
    } else heightCm = parseFloat(form.cm) || null;

    updateProfile({
      name: form.name.trim(),
      goal: form.goal,
      weeklyTarget: Math.min(14, Math.max(1, parseInt(form.weeklyTarget, 10) || 3)),
      heightCm, heightUnit: form.heightUnit,
      birthYear: year >= 1900 && year <= new Date().getFullYear() ? year : null,
      targetWeight: parseFloat(form.targetWeight) || null
    });

    // A changed current weight becomes a body log entry
    const cw = parseFloat(form.currentWeight);
    if (cw > 0 && cw !== lastWeight) {
      saveBodyEntry({ id: generateId(), date: new Date().toISOString(), weight: cw, bodyFat: null, bmi: null, notes: '', measurements: {} });
    }
    showToast('Profile saved', 'success');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Edit profile" maxWidth={480}>
      <Stack spacing={2} sx={{ pt: 1 }}>
        <TextField label="Name" {...field('name')} fullWidth slotProps={{ htmlInput: { maxLength: 40 } }} />
        <TextField select label="Goal" {...field('goal')} fullWidth>
          {GOALS.map(g => <MenuItem key={g.value} value={g.value}>{g.label}</MenuItem>)}
        </TextField>
        <NumField center={false} label="Sessions per week" min={1} max={14} fullWidth {...field('weeklyTarget')} />

        <Box>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
            <Typography variant="body2" color="text.secondary">Height</Typography>
            <ToggleButtonGroup exclusive size="small" value={form.heightUnit} aria-label="Height unit"
              onChange={(_, v) => v && setForm(f => ({ ...f, heightUnit: v }))}>
              <ToggleButton value="cm" sx={{ px: 2, minHeight: 36 }}>cm</ToggleButton>
              <ToggleButton value="ft" sx={{ px: 2, minHeight: 36 }}>ft / in</ToggleButton>
            </ToggleButtonGroup>
          </Box>
          {form.heightUnit === 'ft' ? (
            <Stack direction="row" spacing={2}>
              <NumField center={false} label="Feet" min={0} max={8} fullWidth {...field('ft')} />
              <NumField center={false} label="Inches" min={0} max={11} fullWidth {...field('inch')} />
            </Stack>
          ) : (
            <NumField center={false} label="Centimeters" step={1} fullWidth {...field('cm')} />
          )}
        </Box>

        <Stack direction="row" spacing={2}>
          <NumField center={false} label={`Current weight (${unit})`} step={0.1} fullWidth {...field('currentWeight')} />
          <NumField center={false} label={`Target weight (${unit})`} step={0.1} fullWidth {...field('targetWeight')} />
        </Stack>
        <NumField center={false} label="Birth year" min={1900} max={new Date().getFullYear()} fullWidth {...field('birthYear')} />
        <Typography variant="caption" color="text.secondary">Stored only on this device.</Typography>
        <Button variant="contained" startIcon={<Icon name="check" />} onClick={save}>Save profile</Button>
      </Stack>
    </Modal>
  );
}

function Stat({ label, value }) {
  return (
    <Panel sx={{ height: '100%' }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontFamily: MONO, fontSize: 26, fontWeight: 500, mt: 0.5 }}>{value}</Typography>
    </Panel>
  );
}

// Weekly target, body figures and totals. Opened from the Me page.
export default function ProfileDetails() {
  const { profile, sessions, bodyProgress, settings } = useData();
  const units = settings.units || 'metric';
  const unit = weightUnit(settings);

  const thisWeek = getThisWeekSessions(sessions);
  const weekPct = Math.min(100, (thisWeek / (profile.weeklyTarget || 1)) * 100);
  const first = bodyProgress[0];
  const last = bodyProgress[bodyProgress.length - 1];
  const bmi = calcBmi(last && last.weight, profile.heightCm, units);
  const since = firstSessionDate(sessions) || profile.createdAt;
  const age = profile.birthYear ? new Date().getFullYear() - profile.birthYear : null;
  const fav = favoriteMuscle(sessions);

  // Progress from starting weight toward target, in either direction
  let goalPct = null;
  if (first && last && profile.targetWeight && first.weight !== profile.targetWeight) {
    goalPct = Math.max(0, Math.min(100, ((last.weight - first.weight) / (profile.targetWeight - first.weight)) * 100));
  }

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 1, flexWrap: 'wrap', mb: 2 }}>
        {age && <Chip size="small" label={`${age} years`} />}
        {profile.heightCm && <Chip size="small" label={heightLabel(profile.heightCm, profile.heightUnit)} />}
        {since && <Chip size="small" label={`Since ${formatDate(since)}`} />}
      </Box>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Panel title="Weekly target" sx={{ height: '100%' }}>
            <Typography sx={{ fontFamily: MONO, fontSize: 28, fontWeight: 500 }}>
              {thisWeek}<Typography component="span" color="text.secondary" sx={{ fontFamily: MONO, fontSize: 18 }}> / {profile.weeklyTarget} sessions</Typography>
            </Typography>
            <LinearProgress variant="determinate" value={weekPct} sx={{ height: 10, borderRadius: 5, mt: 1.5 }} />
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {thisWeek >= profile.weeklyTarget ? 'Target reached this week.' : `${profile.weeklyTarget - thisWeek} more to hit your target.`}
            </Typography>
          </Panel>
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <Panel title="Body" sx={{ height: '100%' }}>
            {!last ? (
              <Typography variant="body2" color="text.secondary">Add your current weight with Edit profile, or Log weight above.</Typography>
            ) : (
              <Stack spacing={1.25}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography color="text.secondary" variant="body2">Current weight</Typography>
                  <Typography sx={{ fontFamily: MONO, fontWeight: 600 }}>{last.weight} {unit}</Typography>
                </Box>
                <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                  <Typography color="text.secondary" variant="body2">BMI</Typography>
                  <Typography sx={{ fontFamily: MONO, fontWeight: 600 }}>
                    {bmi ? `${bmi.toFixed(1)} · ${bmiCategory(bmi)}` : 'Add your height'}
                  </Typography>
                </Box>
                {goalPct !== null && (
                  <Box>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.75 }}>
                      <Typography color="text.secondary" variant="body2">Toward {profile.targetWeight} {unit}</Typography>
                      <Typography sx={{ fontFamily: MONO, fontWeight: 600 }}>{Math.round(goalPct)}%</Typography>
                    </Box>
                    <LinearProgress variant="determinate" value={goalPct} sx={{ height: 10, borderRadius: 5 }} />
                  </Box>
                )}
              </Stack>
            )}
          </Panel>
        </Grid>

        <Grid size={{ xs: 6, md: 6 }}><Stat label="Workouts" value={sessions.length} /></Grid>
        <Grid size={{ xs: 6, md: 6 }}><Stat label="Current streak" value={calculateStreak(sessions)} /></Grid>
        <Grid size={{ xs: 6, md: 6 }}><Stat label="Longest streak" value={calculateLongestStreak(sessions)} /></Grid>
        <Grid size={{ xs: 6, md: 6 }}><Stat label="Personal records" value={totalPRs(sessions)} /></Grid>
        <Grid size={{ xs: 6, md: 6 }}><Stat label="Total time" value={formatDuration(sessions.reduce((s, x) => s + (x.duration || 0), 0))} /></Grid>
        <Grid size={{ xs: 6, md: 6 }}><Stat label={`Volume lifted (${unit})`} value={totalVolume(sessions).toLocaleString()} /></Grid>
        <Grid size={{ xs: 6, md: 6 }}><Stat label="Most trained" value={fav || '—'} /></Grid>
        <Grid size={{ xs: 6, md: 6 }}><Stat label="Last backup" value={profile.lastBackupAt ? formatDate(profile.lastBackupAt) : 'Never'} /></Grid>
      </Grid>
    </Box>
  );
}
