import { useEffect, useLayoutEffect, useState } from 'react';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { completeOnboarding } from '../lib/storage.js';
import { formatMinSec } from '../lib/format.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';

const TOAST_ICONS = { success: 'check', error: 'circle-alert', info: 'info', warning: 'triangle-alert' };

export function Toasts() {
  const { toasts } = useUI();
  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map(t => (
        <div key={t.id} className={`toast toast-${t.type} ${t.removing ? 'removing' : ''}`}>
          <Icon name={TOAST_ICONS[t.type] || 'info'} />
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

export function ConfirmDialog() {
  const { confirmCfg, closeConfirm } = useUI();
  const cfg = confirmCfg;
  return (
    <div
      className={`modal-overlay ${cfg ? 'active' : ''}`}
      onMouseDown={(e) => { if (e.target === e.currentTarget) closeConfirm(); }}
      style={{ zIndex: 600 }}
    >
      {cfg && (
        <div className="modal confirm-modal" style={{ maxWidth: 420 }} role="alertdialog" aria-label={cfg.title}>
          <div className="modal-body">
            <div className={`confirm-icon ${cfg.danger ? 'danger' : ''}`}>
              <Icon name={cfg.danger ? 'triangle-alert' : 'circle-help'} />
            </div>
            <h3 className="modal-title" style={{ textAlign: 'center' }}>{cfg.title}</h3>
            <p className="confirm-text">{cfg.message}</p>
          </div>
          <div className="modal-footer">
            <button className="btn btn-secondary" onClick={closeConfirm}>Cancel</button>
            <button className={`btn ${cfg.danger ? 'btn-danger' : 'btn-primary'}`}
              onClick={() => { closeConfirm(); cfg.onConfirm && cfg.onConfirm(); }}>
              {cfg.confirmText}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export function RestTimerOverlay() {
  const { rest, skipRestTimer, addRestTime } = useUI();
  const circumference = 2 * Math.PI * 90;
  const offset = rest.total ? circumference * (1 - rest.remaining / rest.total) : 0;
  return (
    <div className={`rest-timer-overlay ${rest.active ? 'active' : ''}`} role="timer" aria-hidden={!rest.active}>
      <div className="rest-timer-circle">
        <svg viewBox="0 0 200 200">
          <circle className="track" cx="100" cy="100" r="90" />
          <circle className="progress" cx="100" cy="100" r="90"
            style={{ strokeDasharray: circumference, strokeDashoffset: offset }} />
        </svg>
        <div className="rest-timer-time">
          <div className="time">{formatMinSec(rest.remaining)}</div>
          <div className="label">Rest time</div>
        </div>
      </div>
      <div className="rest-timer-actions">
        <button className="btn btn-secondary" onClick={skipRestTimer}><Icon name="skip-forward" /> Skip</button>
        <button className="btn btn-primary" onClick={() => addRestTime(15)}><Icon name="plus" /> +15s</button>
      </div>
    </div>
  );
}

const STEPS = [
  { page: 'workouts', text: 'Create your first routine here' },
  { page: 'library', text: 'Browse the library and add exercises to routines' },
  { page: 'progress', text: 'Track progress and personal records here' }
];

export function Onboarding() {
  const data = useData();
  const [idx, setIdx] = useState(0);
  const [pos, setPos] = useState(null);

  const visible = !data.onboardingComplete && window.innerWidth > 1024 && idx < STEPS.length;

  useLayoutEffect(() => {
    if (!visible) return;
    const el = document.querySelector(`.sidebar-nav-item[data-page="${STEPS[idx].page}"]`);
    if (!el) { setIdx(i => i + 1); return; }
    const r = el.getBoundingClientRect();
    setPos({ top: r.top + window.scrollY - 10, left: r.right + 16 });
  }, [visible, idx]);

  // Finished or skipped → remember it
  useEffect(() => {
    if (!data.onboardingComplete && idx >= STEPS.length) completeOnboarding();
  }, [idx, data.onboardingComplete]);

  if (!visible || !pos) return null;
  return (
    <div className="onboarding-tooltip" style={pos}>
      <div className="onboarding-tooltip-text">{STEPS[idx].text}</div>
      <div className="onboarding-tooltip-actions">
        <button className="btn btn-ghost btn-sm" onClick={() => completeOnboarding()}>Skip</button>
        <button className="btn btn-primary btn-sm" onClick={() => setIdx(idx + 1)}>
          {idx < STEPS.length - 1 ? 'Next' : 'Done'}
        </button>
      </div>
    </div>
  );
}

export { Modal };
