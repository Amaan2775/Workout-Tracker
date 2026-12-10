import { useEffect, useState } from 'react';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { CATEGORIES, getExerciseById } from '../data/exerciseLibrary.js';
import {
  getActiveSession, clearActiveSession, deleteRoutine, generateId, getRoutineById, getSessions, getSettings,
  saveRoutine, saveSession
} from '../lib/storage.js';
import { beginSession, updateActiveSession } from '../lib/session.js';
import { calculateStreak, isPersonalRecord, newRoutineSlot } from '../lib/stats.js';
import { formatDuration, formatTimerDisplay, weightUnit } from '../lib/format.js';
import { fireConfetti } from '../lib/feedback.js';
import Icon from '../components/Icon.jsx';
import Modal from '../components/Modal.jsx';
import { MuscleBadge, MuscleIcon } from '../components/Muscle.jsx';
import { ExercisePicker } from '../components/Pickers.jsx';

/* ---------------- Routine editor ---------------- */

function RoutineEditor({ routineId, onClose }) {
  const open = routineId !== null;
  const { showToast } = useUI();
  const [name, setName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [slots, setSlots] = useState([]);
  const [picker, setPicker] = useState(false);
  const [dragFrom, setDragFrom] = useState(null);

  const existing = routineId && routineId !== 'new' ? getRoutineById(routineId) : null;

  // Load the routine each time the editor opens
  useEffect(() => {
    if (!open) return;
    setName(existing ? existing.name : '');
    setCategory(existing ? existing.category : CATEGORIES[0]);
    setSlots(existing ? JSON.parse(JSON.stringify(existing.exercises)) : []);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [routineId]);

  const patch = (idx, changes) => setSlots(list => list.map((s, i) => (i === idx ? { ...s, ...changes } : s)));
  const num = (v) => parseInt(v, 10) || 0;

  const save = () => {
    if (!name.trim()) { showToast('Please enter a routine name', 'warning'); return; }
    saveRoutine({
      id: existing ? existing.id : generateId(),
      name: name.trim(),
      category,
      exercises: slots,
      createdAt: existing ? existing.createdAt : new Date().toISOString()
    });
    showToast(existing ? 'Routine updated' : 'Routine created', 'success');
    onClose();
  };

  const drop = (to) => {
    if (dragFrom === null || dragFrom === to) return;
    setSlots(list => {
      const copy = [...list];
      const [moved] = copy.splice(dragFrom, 1);
      copy.splice(to, 0, moved);
      return copy;
    });
    setDragFrom(null);
  };

  return (
    <>
      <Modal open={open} onClose={onClose} title={existing ? 'Edit routine' : 'New routine'} maxWidth={700}>
        <div className="form-group">
          <label className="form-label" htmlFor="routine-name">Routine name</label>
          <input id="routine-name" type="text" className="form-input" value={name}
            onChange={e => setName(e.target.value)} placeholder="e.g. Push Day A" />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="routine-category">Category</label>
          <select id="routine-category" className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
            {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
          </select>
        </div>

        <div className="form-label mb-md flex items-center justify-between">
          <span>Exercises ({slots.length})</span>
          <button className="btn btn-primary btn-sm" onClick={() => setPicker(true)}><Icon name="plus" /> Add exercise</button>
        </div>

        <div className="editor-list">
          {slots.length === 0 && (
            <div className="empty-state" style={{ padding: 'var(--space-2xl)' }}>
              <div className="empty-state-icon"><Icon name="clipboard-list" /></div>
              <p className="text-secondary text-sm">Add exercises to your routine</p>
            </div>
          )}
          {slots.map((slot, idx) => {
            const ex = getExerciseById(slot.exerciseId);
            if (!ex) return null;
            const timed = slot.duration !== null;
            return (
              <div key={idx} className={`card-static editor-slot ${dragFrom === idx ? 'dragging' : ''}`}
                onDragOver={e => e.preventDefault()} onDrop={e => { e.preventDefault(); drop(idx); }}>
                <div className="flex items-center justify-between mb-md">
                  <div className="flex items-center gap-md">
                    <span className="drag-handle" draggable onDragStart={() => setDragFrom(idx)} onDragEnd={() => setDragFrom(null)}>
                      <Icon name="grip-vertical" />
                    </span>
                    <MuscleIcon group={ex.muscleGroup} />
                    <strong style={{ fontFamily: 'var(--font-display)' }}>{ex.name}</strong>
                    <MuscleBadge group={ex.muscleGroup} />
                  </div>
                  <button className="btn btn-ghost btn-sm" aria-label="Remove exercise"
                    onClick={() => setSlots(list => list.filter((_, i) => i !== idx))}><Icon name="x" /></button>
                </div>

                <div className="flex gap-md items-center" style={{ flexWrap: 'wrap' }}>
                  <div className="flex items-center gap-sm">
                    <label className="text-xs text-secondary">Type:</label>
                    <label className="toggle" style={{ width: 36, height: 20 }}>
                      <input type="checkbox" checked={timed}
                        onChange={e => patch(idx, e.target.checked ? { duration: 30, reps: null } : { duration: null, reps: 12 })} />
                      <span className="toggle-slider" title={timed ? 'Time-based' : 'Rep-based'} />
                    </label>
                    <span className="text-xs text-secondary">{timed ? 'Time' : 'Reps'}</span>
                  </div>
                  <div className="flex items-center gap-sm">
                    <label className="text-xs text-secondary">Sets:</label>
                    <input type="number" className="form-input number-input form-input-sm" value={slot.sets} min="1" max="20"
                      onChange={e => patch(idx, { sets: num(e.target.value) })} />
                  </div>
                  {timed ? (
                    <div className="flex items-center gap-sm">
                      <label className="text-xs text-secondary">Seconds:</label>
                      <input type="number" className="form-input number-input form-input-sm" value={slot.duration || 30} min="5" max="600"
                        onChange={e => patch(idx, { duration: num(e.target.value) })} />
                    </div>
                  ) : (
                    <div className="flex items-center gap-sm">
                      <label className="text-xs text-secondary">Reps:</label>
                      <input type="number" className="form-input number-input form-input-sm" value={slot.reps ?? 12} min="1" max="100"
                        onChange={e => patch(idx, { reps: num(e.target.value) })} />
                    </div>
                  )}
                  <div className="flex items-center gap-sm">
                    <label className="text-xs text-secondary">Rest:</label>
                    <input type="number" className="form-input number-input form-input-sm" value={slot.rest} min="0" max="300"
                      onChange={e => patch(idx, { rest: num(e.target.value) })} />
                    <span className="text-xs text-secondary">s</span>
                  </div>
                </div>

                <div className="mt-sm">
                  <input type="text" className="form-input form-input-sm w-full" placeholder="Notes (optional)"
                    value={slot.notes || ''} onChange={e => patch(idx, { notes: e.target.value })} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex gap-md justify-between">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save}><Icon name="check" /> {existing ? 'Save changes' : 'Create routine'}</button>
        </div>
      </Modal>

      <ExercisePicker open={picker} onClose={() => setPicker(false)}
        onSelect={(id) => setSlots(list => [...list, newRoutineSlot(getExerciseById(id), getSettings().defaultRest)])} />
    </>
  );
}

/* ---------------- Routines tab ---------------- */

function RoutinesTab({ onEdit }) {
  const { routines } = useData();
  const { showToast, showConfirm, setWorkoutsTab } = useUI();

  const start = (routine) => {
    const go = () => { beginSession(routine); setWorkoutsTab('session'); };
    if (getActiveSession()) {
      showConfirm('Active workout', 'You have an active workout in progress. Discard it and start a new one?',
        () => { clearActiveSession(); go(); }, 'Discard & start', true);
    } else {
      go();
    }
  };

  const copy = (routine) => {
    saveRoutine({ ...routine, id: generateId(), name: `${routine.name} (Copy)`, createdAt: new Date().toISOString() });
    showToast('Routine copied', 'success');
  };

  const remove = (routine) => showConfirm('Delete routine', 'Are you sure you want to delete this routine? This cannot be undone.',
    () => { deleteRoutine(routine.id); showToast('Routine deleted', 'success'); }, 'Delete', true);

  if (routines.length === 0) {
    return (
      <div className="routine-grid">
        <div className="empty-state" style={{ gridColumn: '1/-1' }}>
          <div className="empty-state-icon"><Icon name="dumbbell" /></div>
          <h3 className="empty-state-title">No routines yet</h3>
          <p className="empty-state-text">Create your first routine to get started.</p>
          <button className="btn btn-primary" onClick={() => onEdit('new')}><Icon name="plus" /> New routine</button>
        </div>
      </div>
    );
  }

  return (
    <div className="routine-grid">
      {routines.map(routine => {
        const count = routine.exercises ? routine.exercises.length : 0;
        const sets = routine.exercises ? routine.exercises.reduce((sum, e) => sum + (e.sets || 0), 0) : 0;
        return (
          <div className="routine-card" key={routine.id}>
            <div className="routine-card-header">
              <div>
                <div className="routine-card-title">{routine.name}</div>
                <span className="badge mt-sm">{routine.category}</span>
              </div>
            </div>
            <div className="routine-card-body">
              <div className="routine-card-stat"><Icon name="dumbbell" /><span>{count}</span> exercises</div>
              <div className="routine-card-stat"><Icon name="layers" /><span>{sets}</span> total sets</div>
              <div className="routine-card-stat"><Icon name="clock" />~<span>{Math.round(sets * 1.5)}</span> min</div>
            </div>
            <div className="routine-card-footer">
              <button className="btn btn-primary btn-sm" onClick={() => start(routine)}><Icon name="play" /> Start</button>
              <button className="btn btn-ghost btn-sm" aria-label="Edit routine" onClick={() => onEdit(routine.id)}><Icon name="pencil" /></button>
              <button className="btn btn-ghost btn-sm" aria-label="Copy routine" onClick={() => copy(routine)}><Icon name="copy" /></button>
              <button className="btn btn-ghost btn-sm" aria-label="Delete routine" onClick={() => remove(routine)}><Icon name="trash-2" /></button>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/* ---------------- Active session ---------------- */

function ElapsedTimer({ startedAt }) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  return <div className="session-timer">{formatTimerDisplay(Math.max(0, Math.floor((now - startedAt) / 1000)))}</div>;
}

function SessionTab() {
  const data = useData();
  const session = data.activeSession;
  const { showToast, showConfirm, startRestTimer, setWorkoutsTab } = useUI();
  const [summary, setSummary] = useState(null); // { elapsed }
  const [notes, setNotes] = useState('');
  const unit = weightUnit(data.settings);

  if (!session && !summary) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon"><Icon name="play" /></div>
        <h3 className="empty-state-title">No active workout</h3>
        <p className="empty-state-text">Start a workout from the Routines tab to begin logging.</p>
      </div>
    );
  }

  const setField = (exIdx, setIdx, field, value) =>
    updateActiveSession(s => { s.exercises[exIdx].sets[setIdx][field] = value; });

  const toggleSet = (exIdx, setIdx) => {
    let becameDone = false;
    const next = updateActiveSession(s => {
      const set = s.exercises[exIdx].sets[setIdx];
      set.completed = !set.completed;
      becameDone = set.completed;
      if (becameDone) {
        const ex = s.exercises[exIdx];
        set.pr = isPersonalRecord(getSessions(), ex.exerciseId, set);
        if (set.pr && !s.prs.includes(ex.exerciseId)) s.prs.push(ex.exerciseId);
      } else {
        set.pr = false;
      }
    });
    if (!becameDone || !next) return;

    if (next.exercises[exIdx].sets[setIdx].pr) showToast('New personal record', 'success');

    const settings = getSettings();
    if (settings.enableRestTimer !== false) {
      const rest = next.exercises[exIdx].rest || settings.defaultRest;
      if (rest > 0) startRestTimer(rest);
    }
  };

  const addSet = (exIdx) => updateActiveSession(s => {
    const ex = s.exercises[exIdx];
    ex.sets.push({ reps: ex.targetReps || 0, weight: 0, duration: ex.targetDuration || 0, completed: false });
  });

  const finish = () => {
    setNotes(session.notes || '');
    setSummary({ elapsed: Math.floor((Date.now() - session.startedAt) / 1000) });
    if (session.prs.length > 0) setTimeout(fireConfetti, 500);
  };

  const closeSummary = () => setSummary(null);

  const save = () => {
    saveSession({
      id: session.id,
      routineId: session.routineId,
      routineName: session.routineName,
      category: session.category,
      date: session.date,
      duration: summary.elapsed,
      exercises: session.exercises.map(ex => ({ exerciseId: ex.exerciseId, sets: ex.sets.filter(s => s.completed) })),
      notes,
      prs: session.prs
    });
    clearActiveSession();
    setSummary(null);
    showToast('Workout saved', 'success');
    setWorkoutsTab('routines');

    const streak = calculateStreak(getSessions());
    if ([7, 14, 21, 30, 50, 100].includes(streak)) {
      setTimeout(() => { fireConfetti(); showToast(`${streak}-day streak`, 'success', 5000); }, 800);
    }
  };

  const discard = () => showConfirm('Discard workout', 'Are you sure? All data from this session will be lost.', () => {
    clearActiveSession();
    setSummary(null);
    setWorkoutsTab('routines');
    showToast('Workout discarded', 'info');
  }, 'Discard', true);

  const totalSets = session ? session.exercises.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).length, 0) : 0;
  const totalExercises = session ? session.exercises.filter(ex => ex.sets.some(s => s.completed)).length : 0;

  return (
    <>
      {session && (
        <>
          <div className="session-header">
            <div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600 }}>{session.routineName}</h2>
              <span className="badge mt-sm">{session.category}</span>
            </div>
            <div className="flex items-center gap-lg">
              <ElapsedTimer startedAt={session.startedAt} />
              <button className="btn btn-success" onClick={finish}><Icon name="check-circle" /> Finish</button>
            </div>
          </div>

          {session.exercises.map((ex, exIdx) => (
            <div className="session-exercise-card" key={exIdx}>
              <div className="session-exercise-header">
                <div className="flex items-center gap-md">
                  <MuscleIcon group={ex.muscleGroup} />
                  <span className="session-exercise-name">{ex.name}</span>
                  <MuscleBadge group={ex.muscleGroup} />
                </div>
              </div>

              <div className="session-set-row session-set-head">
                <div className="text-xs font-semibold text-secondary">Set</div>
                <div className="text-xs font-semibold text-secondary">{ex.timeBased ? 'Duration' : 'Reps'}</div>
                <div className="text-xs font-semibold text-secondary">Weight ({unit})</div>
                <div className="text-xs font-semibold text-secondary">Prev</div>
                <div />
              </div>

              {ex.sets.map((set, setIdx) => {
                const prev = ex.previousSets && ex.previousSets[setIdx];
                const prevText = prev ? (ex.timeBased ? `${prev.duration}s` : `${prev.reps}r @ ${prev.weight}${unit}`) : '—';
                return (
                  <div key={setIdx} className={`session-set-row ${set.completed ? 'completed' : ''}`}>
                    <div className="set-number">
                      {setIdx + 1}
                      {set.pr && <span className="badge badge-pr"><Icon name="trophy" />PR</span>}
                    </div>
                    <div>
                      {ex.timeBased
                        ? <input type="number" className="form-input number-input form-input-sm" aria-label="Duration"
                            defaultValue={set.duration} min="1" max="3600"
                            onChange={e => setField(exIdx, setIdx, 'duration', parseFloat(e.target.value) || 0)} />
                        : <input type="number" className="form-input number-input form-input-sm" aria-label="Reps"
                            defaultValue={set.reps} min="0" max="999"
                            onChange={e => setField(exIdx, setIdx, 'reps', parseFloat(e.target.value) || 0)} />}
                    </div>
                    <div>
                      <input type="number" className="form-input number-input form-input-sm" aria-label="Weight"
                        defaultValue={set.weight} min="0" max="999" step="0.5"
                        onChange={e => setField(exIdx, setIdx, 'weight', parseFloat(e.target.value) || 0)} />
                    </div>
                    <div className="previous-data text-xs text-secondary">{prevText}</div>
                    <button className={`set-complete-btn ${set.completed ? 'completed' : ''}`} aria-label="Complete set"
                      aria-pressed={set.completed} onClick={() => toggleSet(exIdx, setIdx)}>
                      <Icon name="check" />
                    </button>
                  </div>
                );
              })}

              <div className="session-add-set">
                <button className="btn btn-ghost btn-sm" onClick={() => addSet(exIdx)}><Icon name="plus" /> Add set</button>
              </div>
            </div>
          ))}
        </>
      )}

      <Modal open={!!summary} onClose={closeSummary} title="Workout summary" maxWidth={480}>
        {summary && session && (
          <>
            <div style={{ textAlign: 'center', marginBottom: 'var(--space-2xl)' }}>
              <div className="empty-state-icon" style={{ margin: '0 auto var(--space-lg)' }}><Icon name="check" /></div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontWeight: 600, fontSize: 'var(--text-2xl)' }}>Workout complete</h2>
              <p className="text-secondary mt-sm">{session.routineName}</p>
            </div>
            <div style={{ marginBottom: 'var(--space-2xl)' }}>
              <div className="summary-stat"><span className="label">Duration</span><span className="value">{formatDuration(summary.elapsed)}</span></div>
              <div className="summary-stat"><span className="label">Exercises</span><span className="value">{totalExercises}</span></div>
              <div className="summary-stat"><span className="label">Sets completed</span><span className="value">{totalSets}</span></div>
              <div className="summary-stat"><span className="label">PRs</span><span className="value" style={{ color: 'var(--accent-text)' }}>{session.prs.length}</span></div>
            </div>
            <div className="form-group">
              <label className="form-label" htmlFor="session-notes">Session notes (optional)</label>
              <textarea id="session-notes" className="form-textarea" placeholder="How did it go?" value={notes} onChange={e => setNotes(e.target.value)} />
            </div>
            <div className="flex gap-md">
              <button className="btn btn-danger" style={{ flex: 1 }} onClick={discard}><Icon name="trash-2" /> Discard</button>
              <button className="btn btn-primary" style={{ flex: 2 }} onClick={save}><Icon name="check" /> Save workout</button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}

/* ---------------- Page ---------------- */

export default function Workouts() {
  const { workoutsTab, setWorkoutsTab } = useUI();
  const [editing, setEditing] = useState(null); // null | 'new' | routineId

  return (
    <section id="page-workouts" className="page-view active">
      <div className="page-header">
        <div>
          <h1 className="page-title">Workouts</h1>
          <p className="page-subtitle">Routines and session log</p>
        </div>
        <button className="btn btn-primary" onClick={() => setEditing('new')}><Icon name="plus" /> New routine</button>
      </div>

      <div className="tabs" role="tablist">
        <button role="tab" aria-selected={workoutsTab === 'routines'} className={`tab-btn ${workoutsTab === 'routines' ? 'active' : ''}`}
          onClick={() => setWorkoutsTab('routines')}>Routines</button>
        <button role="tab" aria-selected={workoutsTab === 'session'} className={`tab-btn ${workoutsTab === 'session' ? 'active' : ''}`}
          onClick={() => setWorkoutsTab('session')}>Log session</button>
      </div>

      <div className="tab-content active" key={workoutsTab}>
        {workoutsTab === 'routines' ? <RoutinesTab onEdit={setEditing} /> : <SessionTab />}
      </div>

      <RoutineEditor routineId={editing} onClose={() => setEditing(null)} />
    </section>
  );
}
