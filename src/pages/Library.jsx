import { useState } from 'react';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import {
  DIFFICULTIES, EQUIPMENT_LIST, MUSCLE_GROUPS, getAllExercises, getExerciseById
} from '../data/exerciseLibrary.js';
import { saveCustomExercise } from '../lib/storage.js';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { MuscleBadge, MuscleIcon } from '../components/Muscle.jsx';
import { RoutinePicker } from '../components/Pickers.jsx';

function FilterRow({ label, options, value, onChange, last }) {
  return (
    <div className={last ? 'mb-xl' : 'mb-lg'}>
      <div className="form-label mb-sm text-xs">{label}</div>
      <div className="filter-row">
        {['All', ...options].map(o => (
          <button key={o} className={`filter-pill ${value === o ? 'active' : ''}`} onClick={() => onChange(o)}>{o}</button>
        ))}
      </div>
    </div>
  );
}

function ExerciseDetail({ exerciseId, onClose, onAdd }) {
  const ex = exerciseId ? getExerciseById(exerciseId) : null;
  return (
    <Modal open={!!ex} onClose={onClose} title="Exercise" maxWidth={560}>
      {ex && (
        <>
          <div style={{ textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
            <div className="exercise-card-icon lg"><MuscleIcon group={ex.muscleGroup} /></div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-2xl)' }}>{ex.name}</h2>
            <div className="flex items-center gap-sm" style={{ justifyContent: 'center', marginTop: 'var(--space-md)', flexWrap: 'wrap' }}>
              <MuscleBadge group={ex.muscleGroup} />
              <span className="badge">{ex.difficulty}</span>
              <span className="badge">{ex.equipment}</span>
              {ex.timeBased && <span className="badge"><Icon name="timer" />Time-based</span>}
            </div>
          </div>
          <div className="mb-xl">
            <p style={{ color: 'var(--text-secondary)', lineHeight: 1.7 }}>{ex.description || 'Custom exercise.'}</p>
          </div>
          {ex.secondaryMuscles?.length > 0 && (
            <div className="mb-xl">
              <h4 className="form-label mb-sm">Secondary muscles</h4>
              <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
                {ex.secondaryMuscles.map(m => <span key={m} className="badge">{m}</span>)}
              </div>
            </div>
          )}
          {ex.instructions?.length > 0 && (
            <div className="mb-xl">
              <h4 className="form-label mb-sm">Instructions</h4>
              <ol style={{ paddingLeft: 'var(--space-xl)', display: 'flex', flexDirection: 'column', gap: 'var(--space-md)', color: 'var(--text-secondary)' }}>
                {ex.instructions.map((step, i) => <li key={i} style={{ lineHeight: 1.6 }}>{step}</li>)}
              </ol>
            </div>
          )}
          <button className="btn btn-primary w-full" onClick={() => onAdd(ex.id)}><Icon name="plus" /> Add to routine</button>
        </>
      )}
    </Modal>
  );
}

function CustomExerciseModal({ open, onClose }) {
  const { showToast } = useUI();
  const [name, setName] = useState('');
  const [muscleGroup, setMuscleGroup] = useState(MUSCLE_GROUPS[0]);
  const [difficulty, setDifficulty] = useState(DIFFICULTIES[0]);
  const [equipment, setEquipment] = useState(EQUIPMENT_LIST[0]);
  const [timeBased, setTimeBased] = useState(false);

  const save = () => {
    if (!name.trim()) { showToast('Please enter an exercise name', 'warning'); return; }
    saveCustomExercise({
      id: 'custom-' + Date.now().toString(36),
      name: name.trim(), muscleGroup, secondaryMuscles: [], difficulty, equipment, timeBased,
      description: 'Custom exercise created by you.', instructions: []
    });
    showToast('Custom exercise added', 'success');
    setName('');
    onClose();
  };

  return (
    <Modal open={open} onClose={onClose} title="Create custom exercise" maxWidth={480}>
      <div className="form-group">
        <label className="form-label" htmlFor="custom-ex-name">Exercise name</label>
        <input id="custom-ex-name" type="text" className="form-input" value={name}
          onChange={e => setName(e.target.value)} placeholder="e.g. Weighted pull-up" />
      </div>
      <div className="flex gap-md mb-md">
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label" htmlFor="custom-ex-muscle">Muscle group</label>
          <select id="custom-ex-muscle" className="form-select" value={muscleGroup} onChange={e => setMuscleGroup(e.target.value)}>
            {MUSCLE_GROUPS.map(m => <option key={m}>{m}</option>)}
          </select>
        </div>
        <div className="form-group" style={{ flex: 1 }}>
          <label className="form-label" htmlFor="custom-ex-difficulty">Difficulty</label>
          <select id="custom-ex-difficulty" className="form-select" value={difficulty} onChange={e => setDifficulty(e.target.value)}>
            {DIFFICULTIES.map(d => <option key={d}>{d}</option>)}
          </select>
        </div>
      </div>
      <div className="form-group">
        <label className="form-label" htmlFor="custom-ex-equipment">Equipment</label>
        <select id="custom-ex-equipment" className="form-select" value={equipment} onChange={e => setEquipment(e.target.value)}>
          {EQUIPMENT_LIST.map(e => <option key={e}>{e}</option>)}
        </select>
      </div>
      <div className="form-group flex items-center justify-between mt-lg mb-xl">
        <label className="form-label" style={{ margin: 0 }} htmlFor="custom-ex-time">Time-based exercise</label>
        <label className="toggle">
          <input id="custom-ex-time" type="checkbox" checked={timeBased} onChange={e => setTimeBased(e.target.checked)} />
          <span className="toggle-slider" />
        </label>
      </div>
      <button className="btn btn-primary w-full" onClick={save}><Icon name="check" /> Save exercise</button>
    </Modal>
  );
}

export default function Library() {
  useData(); // re-render when custom exercises change
  const [f, setF] = useState({ muscleGroup: 'All', difficulty: 'All', equipment: 'All', search: '' });
  const [detail, setDetail] = useState(null);
  const [addTo, setAddTo] = useState(null);
  const [custom, setCustom] = useState(false);
  const set = (key) => (value) => setF(prev => ({ ...prev, [key]: value }));

  const q = f.search.toLowerCase();
  const list = getAllExercises().filter(ex => {
    if (f.muscleGroup !== 'All' && ex.muscleGroup !== f.muscleGroup) return false;
    if (f.difficulty !== 'All' && ex.difficulty !== f.difficulty) return false;
    if (f.equipment !== 'All' && ex.equipment !== f.equipment) return false;
    if (q && ![ex.name, ex.muscleGroup, ex.equipment].some(v => v.toLowerCase().includes(q))) return false;
    return true;
  });

  return (
    <section id="page-library" className="page-view active">
      <div className="page-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 className="page-title">Exercise library</h1>
        <button className="btn btn-primary btn-sm" onClick={() => setCustom(true)}><Icon name="plus" /> Add exercise</button>
      </div>

      <div className="search-bar">
        <Icon name="search" />
        <input type="text" aria-label="Search exercises" placeholder="Search" value={f.search} onChange={e => set('search')(e.target.value)} />
      </div>

      <FilterRow label="Muscle group" options={MUSCLE_GROUPS} value={f.muscleGroup} onChange={set('muscleGroup')} />
      <FilterRow label="Difficulty" options={DIFFICULTIES} value={f.difficulty} onChange={set('difficulty')} />
      <FilterRow label="Equipment" options={EQUIPMENT_LIST} value={f.equipment} onChange={set('equipment')} last />

      <div className="exercise-grid">
        {list.length === 0 ? (
          <div className="empty-state" style={{ gridColumn: '1/-1' }}>
            <div className="empty-state-icon"><Icon name="search" /></div>
            <h3 className="empty-state-title">No exercises found</h3>
            <p className="empty-state-text">Try adjusting your filters or search term.</p>
          </div>
        ) : list.map(ex => (
          <div className="exercise-card" key={ex.id}>
            <div className="exercise-card-icon"><MuscleIcon group={ex.muscleGroup} /></div>
            <div className="exercise-card-name">{ex.name}</div>
            <div className="exercise-card-meta">
              <MuscleBadge group={ex.muscleGroup} />
              <span className="badge">{ex.difficulty}</span>
              {ex.timeBased && <span className="badge"><Icon name="timer" />Time</span>}
            </div>
            <div className="text-sm text-secondary" style={{ flex: 1 }}>{ex.equipment}</div>
            <div className="exercise-card-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setDetail(ex.id)}><Icon name="eye" /> Details</button>
              <button className="btn btn-primary btn-sm" onClick={() => setAddTo(ex.id)}><Icon name="plus" /> Add</button>
            </div>
          </div>
        ))}
      </div>

      <ExerciseDetail exerciseId={detail} onClose={() => setDetail(null)}
        onAdd={(id) => { setDetail(null); setAddTo(id); }} />
      <RoutinePicker exerciseId={addTo} onClose={() => setAddTo(null)} />
      <CustomExerciseModal open={custom} onClose={() => setCustom(false)} />
    </section>
  );
}
