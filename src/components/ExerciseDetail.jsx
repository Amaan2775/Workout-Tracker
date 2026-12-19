import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { getExerciseById, getTracking } from '../data/exerciseLibrary.js';
import { EXERCISE_TIPS } from '../data/exerciseTips.js';
import Icon from './Icon.jsx';
import Modal from './Modal.jsx';
import { MuscleBadge } from './Muscle.jsx';

const TRACK_LABEL = { weight: 'Weight and reps', reps: 'Reps', band: 'Band level and reps', time: 'Time' };

// Form guide for one exercise. Opened from the picker and the live workout.
export default function ExerciseDetail({ exerciseId, onClose, zIndex = 1600 }) {
  const ex = exerciseId ? getExerciseById(exerciseId) : null;
  const tips = (ex && EXERCISE_TIPS[ex.id]) || [];
  const demo = ex ? `https://www.youtube.com/results?search_query=${encodeURIComponent(ex.name + ' exercise form')}` : '#';
  return (
    <Modal open={!!ex} onClose={onClose} title={ex ? ex.name : ''} zIndex={zIndex}>
      {ex && (
        <Box sx={{ display: 'grid', gap: 2.5 }}>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, alignItems: 'center' }}>
            <MuscleBadge group={ex.muscleGroup} />
            {(ex.secondaryMuscles || []).map(m => <Chip key={m} size="small" variant="outlined" label={m} />)}
            {ex.equipment && <Chip size="small" variant="outlined" label={ex.equipment} />}
            {ex.difficulty && <Chip size="small" variant="outlined" label={ex.difficulty} />}
            <Chip size="small" variant="outlined" label={`Logged as: ${TRACK_LABEL[getTracking(ex)] || 'Reps'}`} />
          </Box>
          {ex.description && <Typography color="text.secondary">{ex.description}</Typography>}
          {(ex.instructions || []).length > 0 && (
            <Box>
              <Typography variant="h5" component="h3" sx={{ mb: 1 }}>How to do it</Typography>
              <Box component="ol" sx={{ m: 0, pl: 3, display: 'grid', gap: 0.75 }}>
                {ex.instructions.map((s, i) => <li key={i}><Typography>{s}</Typography></li>)}
              </Box>
            </Box>
          )}
          {tips.length > 0 && (
            <Box>
              <Typography variant="h5" component="h3" sx={{ mb: 1 }}>Form tips</Typography>
              <Box component="ul" sx={{ m: 0, pl: 3, display: 'grid', gap: 0.75 }}>
                {tips.map((t, i) => <li key={i}><Typography>{t}</Typography></li>)}
              </Box>
            </Box>
          )}
          <Button variant="outlined" component="a" href={demo} target="_blank" rel="noopener noreferrer" startIcon={<Icon name="play" />}>
            Watch a demo
          </Button>
        </Box>
      )}
    </Modal>
  );
}
