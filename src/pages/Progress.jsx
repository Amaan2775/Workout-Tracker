import { useState } from 'react';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { generateId, saveBodyEntry } from '../lib/storage.js';
import {
  calculateLongestStreak, calculateStreak, getLoggedExercises, getPRData, getPRHistory
} from '../lib/stats.js';
import {
  bodyWeightConfig, consistencyConfig, durationConfig, radarConfig, strengthConfig
} from '../lib/chartConfigs.js';
import { formatDate, formatDuration, lengthUnit, timeAgo, weightUnit } from '../lib/format.js';
import Icon from '../components/Icon.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';

const today = () => new Date().toISOString().split('T')[0];

function Tabs({ options, value, onChange, cls, btnCls }) {
  return (
    <div className={cls}>
      {options.map(o => (
        <button key={o} className={`${btnCls} ${value === o ? 'active' : ''}`} onClick={() => onChange(o)}>{o}</button>
      ))}
    </div>
  );
}

function Strength({ sessions, unit }) {
  const exercises = getLoggedExercises(sessions);
  const [exerciseId, setExerciseId] = useState('');
  const [range, setRange] = useState('1M');
  const [metric, setMetric] = useState('weight');
  const history = exerciseId ? getPRHistory(sessions, exerciseId).reverse() : [];

  return (
    <div className="section">
      <h2 className="section-title"><Icon name="dumbbell" />Strength progress</h2>
      <div className="flex items-center gap-lg mb-xl" style={{ flexWrap: 'wrap' }}>
        <div className="form-group" style={{ marginBottom: 0, minWidth: 200 }}>
          <select className="form-select" aria-label="Exercise" value={exerciseId} onChange={e => setExerciseId(e.target.value)}>
            <option value="">Select exercise</option>
            {exercises.map(ex => <option key={ex.id} value={ex.id}>{ex.name}</option>)}
          </select>
        </div>
        <Tabs cls="time-range-tabs" btnCls="time-range-btn" options={['1W', '1M', '2M', '3M', '6M', '1Y']} value={range} onChange={setRange} />
        <div className="metric-toggle">
          {[['weight', 'Weight'], ['volume', 'Volume'], ['reps', 'Reps'], ['sets', 'Sets']].map(([k, label]) => (
            <button key={k} className={`metric-btn ${metric === k ? 'active' : ''}`} onClick={() => setMetric(k)}>{label}</button>
          ))}
        </div>
      </div>
      <div className="card-static">
        <ChartCanvas height={300} deps={[sessions, exerciseId, range, metric, unit]}
          build={(c) => exerciseId ? strengthConfig(c, sessions, exerciseId, range, metric, unit) : null} />
      </div>

      <div className="card-static mt-xl">
        <div className="card-header"><h3 className="card-title">PR history</h3></div>
        <div style={{ overflowX: 'auto' }}>
          <table className="pr-table">
            <thead><tr><th>Date</th><th>Reps</th><th>Weight</th><th>Volume</th></tr></thead>
            <tbody>
              {history.length === 0 ? (
                <tr><td colSpan="4" style={{ textAlign: 'center', color: 'var(--text-tertiary)', padding: 'var(--space-2xl)' }}>
                  {exerciseId ? 'No history for this exercise.' : 'Select an exercise to view PR history'}
                </td></tr>
              ) : history.map((h, i) => (
                <tr key={i} className={h.isPR ? 'pr-row' : ''}>
                  <td className="text-xs">{formatDate(h.date)}</td>
                  <td className="mono">{h.reps}</td>
                  <td className="mono">{h.weight} <span className="text-xs text-secondary">{unit}</span></td>
                  <td className="mono">{h.volume}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function Consistency({ sessions }) {
  const totalSeconds = sessions.reduce((sum, s) => sum + (s.duration || 0), 0);
  return (
    <div className="section">
      <h2 className="section-title"><Icon name="calendar" />Workout consistency</h2>
      <div className="two-col">
        <div className="card-static">
          <div className="card-header"><h3 className="card-title">Sessions per week</h3></div>
          <ChartCanvas height={250} deps={[sessions]} build={(c) => consistencyConfig(c, sessions)} />
        </div>
        <div className="card-static">
          <div className="card-header"><h3 className="card-title">Avg duration trend</h3></div>
          <ChartCanvas height={250} deps={[sessions]} build={(c) => durationConfig(c, sessions)} />
        </div>
      </div>
      <div className="stats-grid mt-xl">
        <div className="stat-card"><div className="stat-value">{calculateStreak(sessions)}</div><div className="stat-label">Current streak</div></div>
        <div className="stat-card"><div className="stat-value">{calculateLongestStreak(sessions)}</div><div className="stat-label">Longest streak</div></div>
        <div className="stat-card"><div className="stat-value">{sessions.length}</div><div className="stat-label">Total workouts</div></div>
        <div className="stat-card"><div className="stat-value">{formatDuration(totalSeconds)}</div><div className="stat-label">Total time</div></div>
      </div>
    </div>
  );
}

function Focus({ sessions }) {
  const [range, setRange] = useState('1M');
  return (
    <div className="section">
      <h2 className="section-title"><Icon name="target" />Muscle group focus</h2>
      <div className="card-static">
        <div className="flex items-center justify-between mb-xl">
          <Tabs cls="time-range-tabs" btnCls="time-range-btn" options={['1W', '1M', '3M', '6M']} value={range} onChange={setRange} />
        </div>
        <ChartCanvas height={350} style={{ maxWidth: 500, margin: '0 auto' }} deps={[sessions, range]}
          build={(c) => radarConfig(c, sessions, range)} />
      </div>
    </div>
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
      id: generateId(),
      date: new Date(form.date).toISOString(),
      weight,
      bodyFat: n('bodyFat'),
      bmi: n('bmi'),
      notes: form.notes || '',
      measurements: { chest: n('chest'), waist: n('waist'), hips: n('hips'), arms: n('arms'), thighs: n('thighs') }
    });
    showToast('Measurement saved', 'success');
    setForm({ ...EMPTY_FORM, date: today() });
  };

  const first = progress[0];
  const last = progress[progress.length - 1];
  const diff = first && last ? last.weight - first.weight : 0;

  return (
    <div className="section">
      <h2 className="section-title"><Icon name="ruler" />Body progress</h2>
      <div className="card-static mb-xl">
        <div className="card-header"><h3 className="card-title">Log measurement</h3></div>
        <form className="body-progress-form" onSubmit={submit}>
          <div className="form-group"><label className="form-label" htmlFor="bp-date">Date</label>
            <input id="bp-date" type="date" className="form-input form-input-sm" {...field('date')} /></div>
          <div className="form-group"><label className="form-label" htmlFor="bp-weight">Weight</label>
            <input id="bp-weight" type="number" step="0.1" className="form-input form-input-sm" placeholder={unit} {...field('weight')} /></div>
          <div className="form-group"><label className="form-label" htmlFor="bp-bodyfat">Body fat %</label>
            <input id="bp-bodyfat" type="number" step="0.1" className="form-input form-input-sm" placeholder="%" {...field('bodyFat')} /></div>
          <div className="form-group"><label className="form-label" htmlFor="bp-bmi">BMI</label>
            <input id="bp-bmi" type="number" step="0.1" className="form-input form-input-sm" placeholder="BMI" {...field('bmi')} /></div>
          {[['chest', 'Chest'], ['waist', 'Waist'], ['hips', 'Hips'], ['arms', 'Arms'], ['thighs', 'Thighs']].map(([k, label]) => (
            <div className="form-group" key={k}><label className="form-label" htmlFor={`bp-${k}`}>{label}</label>
              <input id={`bp-${k}`} type="number" step="0.1" className="form-input form-input-sm" placeholder={len} {...field(k)} /></div>
          ))}
          <div className="form-group"><label className="form-label" htmlFor="bp-notes">Notes</label>
            <input id="bp-notes" type="text" className="form-input form-input-sm" placeholder="Notes" {...field('notes')} /></div>
          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <button type="submit" className="btn btn-primary btn-sm"><Icon name="plus" /> Save</button>
          </div>
        </form>
      </div>

      <div className="two-col">
        <div className="card-static">
          <div className="card-header"><h3 className="card-title">Weight over time</h3></div>
          <ChartCanvas height={250} deps={[progress, unit]} build={(c) => bodyWeightConfig(c, progress, unit)} />
        </div>
        <div className="card-static">
          <div className="card-header"><h3 className="card-title">Summary</h3></div>
          <div style={{ padding: 'var(--space-lg) 0' }}>
            {progress.length === 0 && <p className="text-secondary text-sm">No data recorded yet. Add your first measurement above.</p>}
            {progress.length === 1 && <p className="text-secondary text-sm">Add one more measurement to see your change.</p>}
            {progress.length >= 2 && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-md)' }}>
                <div className="flex items-center justify-between">
                  <span className="text-secondary text-sm">Starting weight</span>
                  <span className="font-mono font-semibold">{first.weight} <span className="text-xs">{unit}</span></span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-secondary text-sm">Current weight</span>
                  <span className="font-mono font-semibold">{last.weight} <span className="text-xs">{unit}</span></span>
                </div>
                <div className="flex items-center justify-between pt-md" style={{ borderTop: '1px solid var(--border-color)' }}>
                  <span className="font-semibold">Total change</span>
                  <span className="font-mono font-semibold" style={{ color: diff < 0 ? 'var(--color-success)' : 'var(--text-secondary)', fontSize: 'var(--text-lg)' }}>
                    {diff > 0 ? '+' : ''}{diff.toFixed(1)} <span className="text-xs">{unit}</span>
                  </span>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Records({ sessions, unit }) {
  const [sort, setSort] = useState('recent');
  const prs = getPRData(sessions).sort((a, b) => {
    if (sort === 'name') return a.name.localeCompare(b.name);
    if (sort === 'category') return a.muscleGroup.localeCompare(b.muscleGroup);
    return new Date(b.date) - new Date(a.date);
  });

  return (
    <div className="section">
      <h2 className="section-title"><Icon name="trophy" />Personal records</h2>
      <div className="flex items-center gap-md mb-xl">
        <label className="form-label text-sm" style={{ margin: 0 }} htmlFor="pr-sort">Sort by</label>
        <select id="pr-sort" className="form-select form-input-sm" style={{ width: 'auto' }} value={sort} onChange={e => setSort(e.target.value)}>
          <option value="recent">Recent PR</option>
          <option value="name">Exercise name</option>
          <option value="category">Category</option>
        </select>
      </div>
      <div className="pr-grid">
        {prs.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}><p className="text-secondary text-sm">No PRs recorded yet.</p></div>
        ) : prs.map(pr => (
          <div key={pr.exerciseId} className={`pr-card ${pr.isRecent ? 'new-pr' : ''}`}>
            <div className="pr-card-name">{pr.name}</div>
            <div className="pr-card-stats">
              <div className="pr-card-stat"><span className="label">Best weight</span>
                <span className="value">{pr.bestWeight} <span style={{ fontSize: 'var(--text-xs)', color: 'var(--text-secondary)', fontWeight: 'normal' }}>{unit}</span></span></div>
              <div className="pr-card-stat"><span className="label">Best reps</span><span className="value">{pr.bestReps}</span></div>
            </div>
            <div className="flex items-center justify-between mt-md">
              <div className="pr-card-date">{timeAgo(pr.date)}</div>
              {pr.isRecent && <span className="badge badge-pr"><Icon name="trophy" />Recent PR</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Progress() {
  const { sessions, bodyProgress, settings } = useData();
  const unit = weightUnit(settings);
  return (
    <section id="page-progress" className="page-view active">
      <div className="page-header"><h1 className="page-title">Progress</h1></div>
      <Strength sessions={sessions} unit={unit} />
      <Consistency sessions={sessions} />
      <Focus sessions={sessions} />
      <Body progress={bodyProgress} settings={settings} />
      <Records sessions={sessions} unit={unit} />
    </section>
  );
}
