import { useState } from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionDetails from '@mui/material/AccordionDetails';
import AccordionSummary from '@mui/material/AccordionSummary';
import Divider from '@mui/material/Divider';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TextField from '@mui/material/TextField';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { bandLabel, getExerciseById, getTracking } from '../data/exerciseLibrary.js';
import { generateId, saveBodyEntry } from '../lib/storage.js';
import { calculateLongestStreak, calculateStreak, getLoggedExercises, getPRData, getRecentSessions, weightTrend } from '../lib/stats.js';
import { bodyWeightConfig, consistencyConfig, durationConfig, radarConfig, strengthConfig } from '../lib/chartConfigs.js';
import { formatDate, formatDuration, lengthUnit, timeAgo, weightUnit } from '../lib/format.js';
import Icon from '../components/Icon.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import NumField from '../components/NumField.jsx';
import { stalledExercises } from '../lib/suggestions.js';
import AiInsight from '../components/AiInsight.jsx';
import Compare from '../components/Compare.jsx';
import Heatmap from '../components/Heatmap.jsx';
import { PageHeader, Panel, SectionTitle } from '../components/ui.jsx';
import { MONO } from '../theme/theme.js';

const today = () => new Date().toISOString().split('T')[0];

function Toggle({ options, value, onChange, ...rest }) {
  return (
    <ToggleButtonGroup exclusive size="small" value={value} onChange={(_, v) => v && onChange(v)} sx={{ overflowX: 'auto', maxWidth: '100%' }} {...rest}>
      {options.map(o => {
        const [k, label] = Array.isArray(o) ? o : [o, o];
        return <ToggleButton key={k} value={k} sx={{ minHeight: 40, fontFamily: MONO }}>{label}</ToggleButton>;
      })}
    </ToggleButtonGroup>
  );
}

const FIRST_METRIC = { weight: 'weight', reps: 'reps', band: 'weight', time: 'duration' };

// One chart for one exercise, latest exercise by default
function Strength({ sessions, unit }) {
  const exercises = getLoggedExercises(sessions);
  const last = sessions[sessions.length - 1];
  const fallback = last && last.exercises[0] ? last.exercises[0].exerciseId : '';
  const [picked, setExerciseId] = useState('');
  const [range, setRange] = useState('3M');
  const exerciseId = picked || fallback;
  const tracking = exerciseId ? getTracking(getExerciseById(exerciseId)) : 'weight';
  const metric = FIRST_METRIC[tracking];

  if (!exerciseId) return <Panel><Typography color="text.secondary">Finish a workout to see your progress here.</Typography></Panel>;

  return (
    <Panel>
      <Box sx={{ display: 'flex', gap: 1.5, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
        <TextField select size="small" aria-label="Exercise" value={exerciseId} onChange={e => setExerciseId(e.target.value)} sx={{ minWidth: 200, flex: 1 }}>
          {exercises.map(ex => <MenuItem key={ex.id} value={ex.id}>{ex.name}</MenuItem>)}
        </TextField>
        <Toggle options={['1M', '3M', '6M', '1Y']} value={range} onChange={setRange} />
      </Box>
      <ChartCanvas height={260} deps={[sessions, exerciseId, range, unit]}
        build={(c) => strengthConfig(c, sessions, exerciseId, range, metric, unit, tracking)} />
    </Panel>
  );
}

function Stat({ label, value }) {
  return (
    <Panel sx={{ height: '100%' }}>
      <Typography variant="body2" color="text.secondary">{label}</Typography>
      <Typography sx={{ fontFamily: MONO, fontSize: 30, fontWeight: 500 }}>{value}</Typography>
    </Panel>
  );
}

function Consistency({ sessions }) {
  const totalSeconds = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  return (
    <>
      <SectionTitle icon="calendar">Workout consistency</SectionTitle>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}><Panel title="Sessions per week"><ChartCanvas height={250} deps={[sessions]} build={(c) => consistencyConfig(c, sessions)} /></Panel></Grid>
        <Grid size={{ xs: 12, md: 6 }}><Panel title="Avg duration trend"><ChartCanvas height={250} deps={[sessions]} build={(c) => durationConfig(c, sessions)} /></Panel></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="Current streak" value={calculateStreak(sessions)} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="Longest streak" value={calculateLongestStreak(sessions)} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="Total workouts" value={sessions.length} /></Grid>
        <Grid size={{ xs: 6, md: 3 }}><Stat label="Total time" value={formatDuration(totalSeconds)} /></Grid>
      </Grid>
    </>
  );
}

function Focus({ sessions }) {
  const [range, setRange] = useState('1M');
  return (
    <>
      <SectionTitle icon="target">Muscle group focus</SectionTitle>
      <Panel>
        <Toggle options={['1W', '1M', '3M', '6M']} value={range} onChange={setRange} />
        <ChartCanvas height={350} style={{ maxWidth: 500, margin: '16px auto 0' }} deps={[sessions, range]} build={(c) => radarConfig(c, sessions, range)} />
      </Panel>
    </>
  );
}

const EMPTY_FORM = { date: today(), weight: '', bodyFat: '', bmi: '', chest: '', waist: '', hips: '', arms: '', thighs: '', notes: '' };

function Body({ progress, settings }) {
  const { showToast } = useUI();
  const unit = weightUnit(settings);
  const len = lengthUnit(settings);
  const [form, setForm] = useState(EMPTY_FORM);
  const field = (k) => ({ value: form[k], onChange: e => setForm(f => ({ ...f, [k]: e.target.value })) });
  const n = (k) => parseFloat(form[k]) || null;

  const submit = (e) => {
    e.preventDefault();
    const weight = parseFloat(form.weight);
    if (!form.date || isNaN(weight)) { showToast('Date and weight are required', 'warning'); return; }
    saveBodyEntry({
      id: generateId(), date: new Date(form.date).toISOString(), weight,
      bodyFat: n('bodyFat'), bmi: n('bmi'), notes: form.notes || '',
      measurements: { chest: n('chest'), waist: n('waist'), hips: n('hips'), arms: n('arms'), thighs: n('thighs') }
    });
    showToast('Measurement saved', 'success');
    setForm({ ...EMPTY_FORM, date: today() });
  };

  const first = progress[0];
  const last = progress[progress.length - 1];
  const diff = first && last ? last.weight - first.weight : 0;
  const fields = [
    ['weight', 'Weight', unit], ['bodyFat', 'Body fat', '%'], ['bmi', 'BMI', ''],
    ['chest', 'Chest', len], ['waist', 'Waist', len], ['hips', 'Hips', len], ['arms', 'Arms', len], ['thighs', 'Thighs', len]
  ];

  return (
    <>
      <SectionTitle icon="ruler">Body progress</SectionTitle>
      <Panel title="Log measurement" sx={{ mb: 2 }}>
        <Box component="form" onSubmit={submit}>
          <Grid container spacing={1.5}>
            <Grid size={{ xs: 12, sm: 6, md: 3 }}>
              <TextField fullWidth type="date" label="Date" slotProps={{ inputLabel: { shrink: true } }} {...field('date')} />
            </Grid>
            {fields.map(([k, label, suffix]) => (
              <Grid key={k} size={{ xs: 6, sm: 3, md: 3 }}>
                <NumField fullWidth center={false} label={label} step={0.1} placeholder={suffix} {...field(k)}
                  slotProps={suffix ? { input: { endAdornment: <Typography variant="caption" color="text.secondary">{suffix}</Typography> }, htmlInput: { step: 0.1, inputMode: 'decimal' } } : undefined} />
              </Grid>
            ))}
            <Grid size={{ xs: 12, md: 6 }}><TextField fullWidth label="Notes" {...field('notes')} /></Grid>
            <Grid size={{ xs: 12, md: 6 }} sx={{ display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" variant="contained" startIcon={<Icon name="plus" />}>Save</Button>
            </Grid>
          </Grid>
        </Box>
      </Panel>

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <Panel title="Weight over time"><ChartCanvas height={250} deps={[progress, unit]} build={(c) => bodyWeightConfig(c, progress, unit)} /></Panel>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <Panel title="Summary" sx={{ height: '100%' }}>
            {progress.length === 0 && <Typography variant="body2" color="text.secondary">No data recorded yet. Add your first measurement above.</Typography>}
            {progress.length === 1 && <Typography variant="body2" color="text.secondary">Add one more measurement to see your change.</Typography>}
            {progress.length >= 2 && (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                {[['Starting weight', first.weight], ['Current weight', last.weight]].map(([k, v]) => (
                  <Box key={k} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                    <Typography color="text.secondary" variant="body2">{k}</Typography>
                    <Typography sx={{ fontFamily: MONO, fontWeight: 600 }}>{v} {unit}</Typography>
                  </Box>
                ))}
                <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: 1, borderColor: 'divider', pt: 1.5 }}>
                  <Typography sx={{ fontWeight: 600 }}>Total change</Typography>
                  <Typography sx={{ fontFamily: MONO, fontWeight: 600, fontSize: 18, color: diff < 0 ? 'success.main' : 'text.secondary' }}>
                    {diff > 0 ? '+' : ''}{diff.toFixed(1)} {unit}
                  </Typography>
                </Box>
              </Box>
            )}
          </Panel>
        </Grid>
      </Grid>
    </>
  );
}

function Records({ sessions, unit }) {
  const prs = getPRData(sessions).sort((a, b) => new Date(b.date) - new Date(a.date));
  const best = (pr) => {
    if (pr.tracking === 'time') return `${pr.bestDuration} s`;
    if (pr.tracking === 'band') return `${bandLabel(pr.bestWeight)}, ${pr.bestReps} reps`;
    return pr.bestWeight > 0 ? `${pr.bestWeight} ${unit} x ${pr.bestReps}` : `${pr.bestReps} reps`;
  };
  return (
    <>
      <SectionTitle icon="trophy">Records</SectionTitle>
      <Panel sx={{ p: { xs: 1.5, sm: 2 } }}>
        {prs.length === 0 && <Typography color="text.secondary" variant="body2" sx={{ p: 1 }}>No records yet. They show up as you train.</Typography>}
        {prs.map((pr, i) => (
          <Box key={pr.exerciseId}>
            {i > 0 && <Divider />}
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25, px: 0.5 }}>
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography sx={{ fontWeight: 600 }} noWrap>{pr.name}</Typography>
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{timeAgo(pr.date)}</Typography>
              </Box>
              <Typography sx={{ fontFamily: MONO, fontWeight: 600, color: pr.isRecent ? 'primary.main' : 'text.primary' }}>{best(pr)}</Typography>
            </Box>
          </Box>
        ))}
      </Panel>
    </>
  );
}

function Recent({ sessions }) {
  const recent = getRecentSessions(sessions, 5);
  return (
    <Panel title="Recent workouts">
      {recent.length === 0 && <Typography color="text.secondary" variant="body2">Nothing yet.</Typography>}
      {recent.map((s, i) => (
        <Box key={s.id}>
          {i > 0 && <Divider />}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, py: 1.25 }}>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO, minWidth: 72 }}>{timeAgo(s.date)}</Typography>
            <Typography sx={{ fontWeight: 600, flex: 1, minWidth: 0 }} noWrap>{s.routineName || 'Workout'}</Typography>
            <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{formatDuration(s.duration || 0)}</Typography>
          </Box>
        </Box>
      ))}
    </Panel>
  );
}

function WeightPanel({ progress, unit }) {
  const trend = weightTrend(progress);
  if (!trend) {
    return <Panel title="Weight"><Typography color="text.secondary" variant="body2">Log your weight on the Me tab to see the trend here.</Typography></Panel>;
  }
  const { current, change } = trend;
  return (
    <Panel>
      <Box sx={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', mb: 1 }}>
        <Box>
          <Typography variant="body2" color="text.secondary">Weight</Typography>
          <Typography sx={{ fontFamily: MONO, fontSize: 28, fontWeight: 500 }}>{current} {unit}</Typography>
        </Box>
        <Box sx={{ textAlign: 'right' }}>
          <Typography sx={{ fontFamily: MONO, fontWeight: 600, display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
            {change !== 0 && <Icon name={change > 0 ? 'chevron-up' : 'chevron-down'} size={22} />}
            {change === 0 ? 'No change' : `${Math.abs(change)} ${unit}`}
          </Typography>
          <Typography variant="caption" color="text.secondary">last 30 days</Typography>
        </Box>
      </Box>
      {progress.length > 1 && <ChartCanvas height={180} deps={[progress, unit]} build={(c) => bodyWeightConfig(c, progress, unit)} />}
    </Panel>
  );
}

export default function Progress() {
  const { sessions, bodyProgress, settings } = useData();
  const unit = weightUnit(settings);
  return (
    <Box id="page-progress">
      <PageHeader title="Progress" />
      <Compare sessions={sessions} unit={unit} />
      <AiInsight />
      {stalledExercises(sessions).length > 0 && (
        <Panel title="Needs a push" sx={{ mt: 2 }}>
          {stalledExercises(sessions).map(x => (
            <Typography key={x.exerciseId} variant="body2" sx={{ py: 0.5 }}>
              <b>{x.name}</b> has not improved in {x.since} sessions. Try a small jump in weight or one more rep.
            </Typography>
          ))}
        </Panel>
      )}
      <Panel title="Last 12 weeks" sx={{ mt: 2 }}><Heatmap sessions={sessions} /></Panel>
      <Box sx={{ mt: 2 }}><WeightPanel progress={bodyProgress} unit={unit} /></Box>
      <SectionTitle icon="dumbbell">Strength</SectionTitle>
      <Strength sessions={sessions} unit={unit} />
      <Records sessions={sessions} unit={unit} />

      <Accordion disableGutters variant="outlined" sx={{ mt: 3, borderRadius: 3, '&:before': { display: 'none' }, bgcolor: 'background.paper' }}>
        <AccordionSummary expandIcon={<Icon name="chevron-down" />} sx={{ minHeight: 56 }}>
          <Typography variant="h5">More stats</Typography>
        </AccordionSummary>
        <AccordionDetails sx={{ pt: 0 }}>
          <Recent sessions={sessions} />
          <Consistency sessions={sessions} />
          <Focus sessions={sessions} />
          <Body progress={bodyProgress} settings={settings} />
        </AccordionDetails>
      </Accordion>
    </Box>
  );
}
