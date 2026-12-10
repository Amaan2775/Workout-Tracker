import Icon from './Icon.jsx';
import { muscleIcon } from '../data/exerciseLibrary.js';

// Small colored dot + label; the dot is the only categorical color in the UI
export function MuscleBadge({ group }) {
  return (
    <span className="badge">
      <span className={`dot ${String(group || '').toLowerCase()}`} />
      {group}
    </span>
  );
}

export function MuscleIcon({ group, className = 'muscle-icon' }) {
  return <Icon name={muscleIcon(group)} className={className} />;
}
