import { useState } from 'react';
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
import { calculateLongestStreak, calculateStreak, getLoggedExercises, getPRData, getPRHistory } from '../lib/stats.js';
import { bodyWeightConfig, consistencyConfig, durationConfig, radarConfig, strengthConfig } from '../lib/chartConfigs.js';
import { formatDate, formatDuration, lengthUnit, timeAgo, weightUnit } from '../lib/format.js';
import Icon from '../components/Icon.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import NumField from '../components/NumField.jsx';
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

const METRICS = {
  weight: [['weight', 'Weight'], ['volume', 'Volume'], ['reps', 'Reps'], ['sets', 'Sets']],
  reps: [['reps', 'Reps'], ['sets', 'Sets']],
  band: [['weight', 'Band'], ['reps', 'Reps'], ['sets', 'Sets']],
  time: [['duration', 'Seconds'], ['sets', 'Sets']]
};

function Strength({ sessions, unit }) {
  const exercises = getLoggedExercises(sessions);
  const [exerciseId, setExerciseId] = useState('');
  const [range, setRange] = useState('1M');
  const [chosenMetric, setMetric] = useState('weight');
  const tracking = exerciseId ? getTracking(getExerciseById(exerciseId)) : 'weight';
  const metrics = METRICS[tracking];
  const metric = metrics.some(([k]) => k === chosenMetric) ? chosenMetric : metrics[0][0];
  const history = exerciseId ? getPRHistory(sessions, exerciseId).reverse() : [];

  const cols = {
    weight: [['Reps', h => h.reps], ['Weight', h => `${h.weight} ${unit}`], ['Volume', h => h.volume]],
    reps: [['Reps', h => h.reps], ['Sets', h => h.sets]],
    band: [['Reps', h => h.reps], ['Band', h => bandLabel(h.weight)]],
    time: [['Seconds', h => h.duration], ['Sets', h => h.sets]]
  }[tracking];

  return (
    <>
      <SectionTitle icon="dumbbell">Strength progress</SectionTitle>
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', alignItems: 'center', mb: 2 }}>
        <TextField select label="Exercise" value={exerciseId} onChange={e => setExerciseId(e.target.value)} sx={{ minWidth: 220 }}
          slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }}>
          <MenuItem value=""><em>Select exercise</em></MenuItem>
          {exercises.map(ex => <MenuItem key={ex.id} value={ex.id}>{ex.name}</MenuItem>)}
        </TextField>
        <Toggle options={['1W', '1M', '2M', '3M', '6M', '1Y']} value={range} onChange={setRange} />
        <Toggle options={metrics} value={metric} onChange={setMetric} />
      </Box>
      <Panel>
        <ChartCanvas height={300} deps={[sessions, exerciseId, range, metric, unit]}
          build={(c) => exerciseId ? strengthConfig(c, sessions, exerciseId, range, metric, unit, tracking) : null} />
      </Panel>

      <Panel title="PR history" sx={{ mt: 2 }}>
        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small" sx={{ minWidth: 360 }}>
            <TableHead><TableRow><TableCell>Date</TableCell>{cols.map(([l]) => <TableCell key={l}>{l}</TableCell>)}</TableRow></TableHead>
            <TableBody>
              {history.length === 0 ? (
                <TableRow><TableCell colSpan={cols.length + 1} align="center" sx={{ color: 'text.secondary', py: 4 }}>
                  {exerciseId ? 'No history for this exercise.' : 'Select an exercise to view PR history'}
                </TableCell></TableRow>
              ) : history.map((h, i) => (
                <TableRow key={i} sx={h.isPR ? { bgcolor: 'color-mix(in srgb, var(--accent) 12%, transparent)' } : undefined}>
                  <TableCell sx={{ fontSize: 12 }}>{formatDate(h.date)}</TableCell>
                  {cols.map(([l, get]) => <TableCell key={l} sx={{ fontFamily: MONO }}>{get(h)}</TableCell>)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Box>
      </Panel>
    </>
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
  const [sort, setSort] = useState('recent');
  const prs = getPRData(sessions).sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'category') return a.muscleGroup.localeCompare(b.muscleGroup);
    return new Date(b.date) - new Date(a.date);
  });
  const Val = ({ label, children }) => (
    <Box><Typography variant="caption" color="text.secondary">{label}</Typography><Typography sx={{ fontFamily: MONO, fontSize: 22, fontWeight: 500 }}>{children}</Typography></Box>
  );

  return (
    <>
      <SectionTitle icon="trophy">Personal records</SectionTitle>
      <TextField select label="Sort by" value={sort} onChange={e => setSort(e.target.value)} sx={{ mb: 2, minWidth: 180 }}>
        <MenuItem value="recent">Recent PR</MenuItem><MenuItem value="name">Exercise name</MenuItem><MenuItem value="category">Category</MenuItem>
      </TextField>
      <Grid container spacing={2}>
        {prs.length === 0 && <Grid size={12}><Typography color="text.secondary" variant="body2">No PRs recorded yet.</Typography></Grid>}
        {prs.map(pr => (
          <Grid key={pr.exerciseId} size={{ xs: 12, sm: 6, md: 4 }}>
            <Panel sx={{ borderColor: pr.isRecent ? 'primary.main' : 'divider' }}>
              <Typography variant="h5" sx={{ mb: 1.5 }}>{pr.name}</Typography>
              <Box sx={{ display: 'flex', gap: 4 }}>
                {pr.tracking === 'time' ? <Val label="Best time">{pr.bestDuration} s</Val> : (
                  <>
                    {pr.tracking === 'band' ? <Val label="Best band">{bandLabel(pr.bestWeight)}</Val>
                      : (pr.tracking === 'weight' || pr.bestWeight > 0) && <Val label="Best weight">{pr.bestWeight} {unit}</Val>}
                    <Val label="Best reps">{pr.bestReps}</Val>
                  </>
                )}
              </Box>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mt: 1.5 }}>
                <Typography variant="caption" color="text.secondary" sx={{ fontFamily: MONO }}>{timeAgo(pr.date)}</Typography>
                {pr.isRecent && <Chip size="small" color="primary" icon={<Icon name="trophy" size={14} />} label="Recent PR" />}
              </Box>
            </Panel>
          </Grid>
        ))}
      </Grid>
    </>
  );
}

export default function Progress() {
  const { sessions, bodyProgress, settings } = useData();
  const unit = weightUnit(settings);
  return (
    <Box id="page-progress">
      <PageHeader title="Progress" />
      <Strength sessions={sessions} unit={unit} />
      <Consistency sessions={sessions} />
      <Focus sessions={sessions} />
      <Body progress={bodyProgress} settings={settings} />
      <Records sessions={sessions} unit={unit} />
    </Box>
  );
}
