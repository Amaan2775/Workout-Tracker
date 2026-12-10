import { useState } from 'react';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { MUSCLE_GROUPS, getAllExercises, getExerciseById } from '../data/exerciseLibrary.js';
import { getSettings, saveRoutine } from '../lib/storage.js';
import { newRoutineSlot } from '../lib/stats.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import { MuscleBadge, MuscleIcon } from './Muscle.jsx';

// Choose an exercise (used by the routine editor)
export function ExercisePicker({ open, onClose, onSelect }) {
  useData(); // re-render when custom exercises change
  const [group, setGroup] = useState('All');
  const [search, setSearch] = useState('');

  const list = getAllExercises().filter(ex => {
    if (group !== 'All' && ex.muscleGroup !== group) return false;
    if (search) {
      const q = search.toLowerCase();
      if (!ex.name.toLowerCase().includes(q) && !ex.muscleGroup.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  return (
    <Modal open={open} onClose={onClose} title="Add exercise" zIndex={450}>
      <div className="search-bar mb-lg">
        <Icon name="search" />
        <input type="text" placeholder="Search" value={search} onChange={e => setSearch(e.target.value)} />
      </div>
      <div className="filter-row mb-lg">
        {['All', ...MUSCLE_GROUPS].map(g => (
          <button key={g} className={`filter-pill ${group === g ? 'active' : ''}`} onClick={() => setGroup(g)}>{g}</button>
        ))}
      </div>
      <div className="picker-list">
        {list.map(ex => (
          <button key={ex.id} className="activity-item picker-item" onClick={() => { onSelect(ex.id); onClose(); }}>
            <MuscleIcon group={ex.muscleGroup} />
            <span className="activity-title">{ex.name}</span>
            <MuscleBadge group={ex.muscleGroup} />
            {ex.timeBased && <span className="badge"><Icon name="timer" /></span>}
          </button>
        ))}
      </div>
    </Modal>
  );
}

// Choose a routine to append an exercise to (used by the library)
export function RoutinePicker({ exerciseId, onClose }) {
  const { routines } = useData();
  const { showToast, setPage } = useUI();

  const add = (routine) => {
    const ex = getExerciseById(exerciseId);
    if (ex) {
      saveRoutine({ ...routine, exercises: [...routine.exercises, newRoutineSlot(ex, getSettings().defaultRest)] });
      showToast(`Added to ${routine.name}`, 'success');
    }
    onClose();
  };

  return (
    <Modal open={!!exerciseId} onClose={onClose} title="Select routine" maxWidth={400} zIndex={450}>
      {routines.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Icon name="dumbbell" /></div>
          <p className="empty-state-text text-sm">No routines available. Create a routine first in the Workouts tab.</p>
          <button className="btn btn-primary btn-sm" onClick={() => { onClose(); setPage('workouts'); }}>Go to Workouts</button>
        </div>
      ) : (
        <>
          <p className="text-secondary text-sm mb-md">Select a routine to add this exercise to:</p>
          <div className="picker-list" style={{ maxHeight: 300 }}>
            {routines.map(r => (
              <button key={r.id} className="btn btn-secondary" style={{ justifyContent: 'flex-start' }} onClick={() => add(r)}>
                <Icon name="clipboard-list" /> {r.name}
              </button>
            ))}
          </div>
        </>
      )}
    </Modal>
  );
}
