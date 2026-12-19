// ============================================
// EXERCISE LIBRARY — Pre-seeded Data
// ============================================

import { getCustomExercises } from '../lib/storage.js';

export const MUSCLE_GROUPS = [
  'Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Core', 'Cardio'
];

// Lucide icon name per muscle group
export const MUSCLE_GROUP_ICONS = {
  'Chest': 'shield',
  'Back': 'layers',
  'Shoulders': 'triangle',
  'Arms': 'dumbbell',
  'Legs': 'footprints',
  'Core': 'target',
  'Cardio': 'heart-pulse'
};

export function muscleIcon(group) {
  return MUSCLE_GROUP_ICONS[group] || 'dumbbell';
}

export const CATEGORIES = [
  'Push/Pull/Legs',
  'Upper/Lower',
  'Cardio',
  'Full Body',
  'Custom'
];

export const DIFFICULTIES = ['Beginner', 'Intermediate', 'Advanced'];

export const EQUIPMENT_LIST = [
  'Bodyweight',
  'Resistance Band',
  'Dumbbells',
  'Kettlebell',
  'Barbell',
  'Pull-up Bar',
  'Other'
];

// How an exercise is logged:
//   weight = reps + load, reps = reps (+ optional added load), band = reps + band level, time = seconds
export const TRACKING_TYPES = [
  { value: 'weight', label: 'Reps and weight' },
  { value: 'reps', label: 'Reps only (bodyweight)' },
  { value: 'band', label: 'Reps and band level' },
  { value: 'time', label: 'Time' }
];

// Band levels are stored in the set's `weight` field as 1-5, so PRs and charts work unchanged
export const BAND_LEVELS = [
  { value: 1, label: 'Extra light' },
  { value: 2, label: 'Light' },
  { value: 3, label: 'Medium' },
  { value: 4, label: 'Heavy' },
  { value: 5, label: 'Extra heavy' }
];

export function bandLabel(level) {
  const found = BAND_LEVELS.find(b => b.value === level);
  return found ? found.label : '—';
}

export function getTracking(ex) {
  if (!ex) return 'weight';
  if (ex.tracking) return ex.tracking;
  if (ex.timeBased) return 'time';
  if (ex.equipment === 'Resistance Band') return 'band';
  if (ex.equipment === 'Bodyweight' || ex.equipment === 'Pull-up Bar') return 'reps';
  return 'weight';
}

export const DEFAULT_EXERCISES = [
  // ===== CHEST =====
  {
    id: 'ex-chest-001',
    name: 'Push-ups',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders', 'Arms'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'The classic bodyweight chest exercise. Works the entire upper body with emphasis on the chest.',
    instructions: [
      'Start in a high plank position, hands slightly wider than shoulder-width apart.',
      'Keep your body in a straight line from head to heels.',
      'Lower your body until your chest nearly touches the floor.',
      'Push back up to the starting position.',
      'Keep your core engaged throughout the movement.'
    ]
  },
  {
    id: 'ex-chest-002',
    name: 'Wide Push-ups',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A push-up variation with wider hand placement to emphasize the outer chest.',
    instructions: [
      'Start in a plank position with hands placed wider than shoulder-width.',
      'Keep elbows pointing outward at about 45 degrees.',
      'Lower your chest toward the ground slowly.',
      'Push back up, squeezing your chest at the top.',
      'Maintain a straight body line throughout.'
    ]
  },
  {
    id: 'ex-chest-003',
    name: 'Diamond Push-ups',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Arms'],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'Hands form a diamond shape beneath the chest, targeting the inner chest and triceps.',
    instructions: [
      'Place your hands close together under your chest, forming a diamond shape with your index fingers and thumbs.',
      'Keep your body straight from head to heels.',
      'Lower your chest toward your hands.',
      'Push back up, keeping elbows close to your body.',
      'Squeeze your triceps at the top of the movement.'
    ]
  },
  {
    id: 'ex-chest-004',
    name: 'Incline Push-ups',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'Push-ups performed with hands elevated, great for targeting the lower chest and for beginners.',
    instructions: [
      'Place your hands on an elevated surface (chair, bench, or wall).',
      'Walk your feet back until your body forms a straight line.',
      'Lower your chest toward the surface.',
      'Push back up to the starting position.',
      'Keep your core tight throughout.'
    ]
  },
  {
    id: 'ex-chest-005',
    name: 'Chest Press (DB)',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders', 'Arms'],
    difficulty: 'Intermediate',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'A fundamental chest exercise using dumbbells for balanced muscle development.',
    instructions: [
      'Lie on a flat bench or floor with a dumbbell in each hand.',
      'Hold dumbbells at chest level with palms facing forward.',
      'Press the dumbbells up until arms are fully extended.',
      'Lower back down slowly to the starting position.',
      'Keep your back flat and feet planted.'
    ]
  },
  {
    id: 'ex-chest-006',
    name: 'Chest Fly (DB)',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Intermediate',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'An isolation exercise that stretches and contracts the chest muscles through a wide arc.',
    instructions: [
      'Lie on a flat bench or floor with dumbbells held above your chest.',
      'With a slight bend in your elbows, lower the weights out to the sides.',
      'Lower until you feel a stretch in your chest.',
      'Bring the dumbbells back together above your chest.',
      'Squeeze your chest muscles at the top.'
    ]
  },

  // ===== BACK =====
  {
    id: 'ex-back-001',
    name: 'Pull-ups',
    muscleGroup: 'Back',
    secondaryMuscles: ['Arms'],
    difficulty: 'Advanced',
    equipment: 'Pull-up Bar',
    timeBased: false,
    description: 'The king of back exercises. Builds a wide, strong back and powerful grip.',
    instructions: [
      'Grip the bar with hands slightly wider than shoulder-width, palms facing away.',
      'Hang with arms fully extended.',
      'Pull yourself up until your chin clears the bar.',
      'Lower yourself back down with control.',
      'Avoid swinging or using momentum.'
    ]
  },
  {
    id: 'ex-back-002',
    name: 'Chin-ups',
    muscleGroup: 'Back',
    secondaryMuscles: ['Arms'],
    difficulty: 'Intermediate',
    equipment: 'Pull-up Bar',
    timeBased: false,
    description: 'Similar to pull-ups but with an underhand grip, emphasizing the biceps more.',
    instructions: [
      'Grip the bar with hands shoulder-width apart, palms facing toward you.',
      'Hang with arms fully extended.',
      'Pull yourself up until your chin is above the bar.',
      'Lower yourself with control.',
      'Focus on squeezing your back muscles.'
    ]
  },
  {
    id: 'ex-back-003',
    name: 'Bent-over Row (DB)',
    muscleGroup: 'Back',
    secondaryMuscles: ['Arms'],
    difficulty: 'Intermediate',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'A compound pulling exercise for overall back thickness and strength.',
    instructions: [
      'Stand with feet hip-width apart, hold dumbbells at your sides.',
      'Hinge forward at the hips to about 45 degrees, keeping your back straight.',
      'Let the dumbbells hang at arm\'s length.',
      'Pull the dumbbells up to your lower ribcage, squeezing your shoulder blades.',
      'Lower back down with control.'
    ]
  },
  {
    id: 'ex-back-004',
    name: 'Superman',
    muscleGroup: 'Back',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A bodyweight exercise that strengthens the lower back and posterior chain.',
    instructions: [
      'Lie face down with arms extended overhead.',
      'Simultaneously lift your arms, chest, and legs off the floor.',
      'Hold for 1-2 seconds at the top.',
      'Lower back down with control.',
      'Keep your neck neutral throughout.'
    ]
  },
  {
    id: 'ex-back-005',
    name: 'Reverse Snow Angel',
    muscleGroup: 'Back',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A unique exercise that targets the upper back and rear deltoids.',
    instructions: [
      'Lie face down with arms at your sides, palms facing down.',
      'Lift your chest and arms slightly off the floor.',
      'Sweep your arms in an arc from your sides to overhead.',
      'Reverse the movement back to the starting position.',
      'Keep your arms straight and off the floor throughout.'
    ]
  },

  // ===== SHOULDERS =====
  {
    id: 'ex-shoulders-001',
    name: 'Overhead Press (DB)',
    muscleGroup: 'Shoulders',
    secondaryMuscles: ['Arms'],
    difficulty: 'Intermediate',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'The primary shoulder-building exercise. Develops overall shoulder mass and strength.',
    instructions: [
      'Stand or sit with dumbbells at shoulder height, palms facing forward.',
      'Press the dumbbells overhead until arms are fully extended.',
      'Lower back down to shoulder level with control.',
      'Keep your core engaged and avoid arching your back.',
      'Don\'t lock out your elbows at the top.'
    ]
  },
  {
    id: 'ex-shoulders-002',
    name: 'Lateral Raise (DB)',
    muscleGroup: 'Shoulders',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'Isolates the lateral deltoid for wider-looking shoulders.',
    instructions: [
      'Stand with dumbbells at your sides, palms facing in.',
      'With a slight bend in your elbows, raise the weights out to the sides.',
      'Lift until arms are parallel to the floor.',
      'Lower back down slowly.',
      'Avoid using momentum — keep the movement controlled.'
    ]
  },
  {
    id: 'ex-shoulders-003',
    name: 'Front Raise',
    muscleGroup: 'Shoulders',
    secondaryMuscles: ['Chest'],
    difficulty: 'Beginner',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'Targets the front deltoids. Can be performed with dumbbells or bodyweight.',
    instructions: [
      'Stand holding dumbbells in front of your thighs, palms facing back.',
      'Raise one or both arms forward to shoulder height.',
      'Hold briefly at the top.',
      'Lower back down with control.',
      'Alternate arms or do both simultaneously.'
    ]
  },
  {
    id: 'ex-shoulders-004',
    name: 'Pike Push-ups',
    muscleGroup: 'Shoulders',
    secondaryMuscles: ['Arms', 'Chest'],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A bodyweight overhead pressing movement that heavily targets the shoulders.',
    instructions: [
      'Start in a downward dog position, hands and feet on the floor, hips high.',
      'Place hands shoulder-width apart.',
      'Bend your elbows and lower the top of your head toward the floor.',
      'Push back up to the starting position.',
      'Keep your hips elevated throughout the movement.'
    ]
  },

  // ===== ARMS =====
  {
    id: 'ex-arms-001',
    name: 'Bicep Curl (DB)',
    muscleGroup: 'Arms',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'The classic arm exercise for building bicep size and strength.',
    instructions: [
      'Stand with dumbbells at your sides, palms facing forward.',
      'Curl the weights up toward your shoulders.',
      'Squeeze your biceps at the top.',
      'Lower back down slowly.',
      'Keep your elbows pinned to your sides — don\'t swing.'
    ]
  },
  {
    id: 'ex-arms-002',
    name: 'Hammer Curl',
    muscleGroup: 'Arms',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'Targets the brachialis and forearms in addition to the biceps.',
    instructions: [
      'Stand with dumbbells at your sides, palms facing your body.',
      'Curl the weights up while keeping palms facing inward.',
      'Squeeze at the top.',
      'Lower back down with control.',
      'Keep your upper arms stationary.'
    ]
  },
  {
    id: 'ex-arms-003',
    name: 'Tricep Dip',
    muscleGroup: 'Arms',
    secondaryMuscles: ['Chest', 'Shoulders'],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A compound bodyweight exercise that builds tricep strength and size.',
    instructions: [
      'Place your hands on a sturdy chair or bench behind you.',
      'Extend your legs out in front (easier bent, harder straight).',
      'Lower your body by bending your elbows to about 90 degrees.',
      'Push back up to the starting position.',
      'Keep your back close to the chair.'
    ]
  },
  {
    id: 'ex-arms-004',
    name: 'Skull Crusher (DB)',
    muscleGroup: 'Arms',
    secondaryMuscles: [],
    difficulty: 'Intermediate',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'An isolation exercise for the triceps, performed lying down.',
    instructions: [
      'Lie on your back holding dumbbells with arms extended above your chest.',
      'Keeping upper arms stationary, bend at the elbows.',
      'Lower the dumbbells toward your forehead.',
      'Extend your arms back to the starting position.',
      'Keep your elbows pointing toward the ceiling.'
    ]
  },
  {
    id: 'ex-arms-005',
    name: 'Close-grip Push-up',
    muscleGroup: 'Arms',
    secondaryMuscles: ['Chest'],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A push-up variation that emphasizes the triceps more than the chest.',
    instructions: [
      'Start in push-up position with hands placed closer than shoulder-width.',
      'Keep your elbows close to your body as you lower down.',
      'Lower until your chest nearly touches the floor.',
      'Push back up, focusing on squeezing your triceps.',
      'Maintain a tight core throughout.'
    ]
  },

  // ===== LEGS =====
  {
    id: 'ex-legs-001',
    name: 'Squats',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'The fundamental lower body exercise. Builds legs, glutes, and core strength.',
    instructions: [
      'Stand with feet shoulder-width apart, toes slightly turned out.',
      'Push your hips back and bend your knees to lower down.',
      'Go as deep as comfortable (aim for thighs parallel to floor).',
      'Drive through your heels to stand back up.',
      'Keep your chest up and core tight throughout.'
    ]
  },
  {
    id: 'ex-legs-002',
    name: 'Jump Squats',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Cardio'],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'An explosive squat variation that builds power and burns calories.',
    instructions: [
      'Start in a squat position with feet shoulder-width apart.',
      'Lower into a squat.',
      'Explosively jump up, extending your body fully.',
      'Land softly and immediately drop into the next squat.',
      'Keep your knees tracking over your toes on landing.'
    ]
  },
  {
    id: 'ex-legs-003',
    name: 'Lunges',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A unilateral leg exercise that improves balance and leg strength.',
    instructions: [
      'Stand with feet hip-width apart.',
      'Step forward with one leg, lowering your hips until both knees are at 90 degrees.',
      'Your back knee should nearly touch the floor.',
      'Push back to the starting position.',
      'Alternate legs each rep.'
    ]
  },
  {
    id: 'ex-legs-004',
    name: 'Bulgarian Split Squat',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Advanced',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A challenging single-leg exercise that builds serious leg strength and balance.',
    instructions: [
      'Stand a couple of feet in front of a bench or chair.',
      'Place the top of your rear foot on the bench behind you.',
      'Lower your body by bending your front knee.',
      'Go down until your front thigh is parallel to the floor.',
      'Push through your front heel to return to the starting position.'
    ]
  },
  {
    id: 'ex-legs-005',
    name: 'Glute Bridge',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'Targets the glutes and hamstrings. Great for hip strength and posture.',
    instructions: [
      'Lie on your back with knees bent and feet flat on the floor.',
      'Place arms at your sides.',
      'Drive through your heels to lift your hips toward the ceiling.',
      'Squeeze your glutes at the top.',
      'Lower back down with control.'
    ]
  },
  {
    id: 'ex-legs-006',
    name: 'Deadlift (DB)',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Back', 'Core'],
    difficulty: 'Intermediate',
    equipment: 'Dumbbells',
    timeBased: false,
    description: 'A compound exercise that targets the entire posterior chain.',
    instructions: [
      'Stand with feet hip-width apart, holding dumbbells in front of your thighs.',
      'Hinge at the hips, pushing your butt back.',
      'Lower the dumbbells along your legs, keeping them close to your body.',
      'Go until you feel a stretch in your hamstrings.',
      'Drive your hips forward to return to standing.'
    ]
  },
  {
    id: 'ex-legs-007',
    name: 'Calf Raises',
    muscleGroup: 'Legs',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'Isolates the calf muscles for lower leg development.',
    instructions: [
      'Stand with feet hip-width apart.',
      'Rise up onto the balls of your feet.',
      'Hold at the top for a moment, squeezing your calves.',
      'Lower back down slowly.',
      'For extra range, stand on an elevated surface.'
    ]
  },

  // ===== CORE =====
  {
    id: 'ex-core-001',
    name: 'Plank',
    muscleGroup: 'Core',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    description: 'The ultimate core stability exercise. Strengthens the entire midsection.',
    instructions: [
      'Start in a forearm plank position, elbows under shoulders.',
      'Keep your body in a straight line from head to heels.',
      'Engage your core by pulling your belly button toward your spine.',
      'Hold the position for the prescribed time.',
      'Don\'t let your hips sag or pike up.'
    ]
  },
  {
    id: 'ex-core-002',
    name: 'Side Plank',
    muscleGroup: 'Core',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: true,
    description: 'Targets the obliques and improves lateral core stability.',
    instructions: [
      'Lie on your side with your forearm on the ground, elbow under shoulder.',
      'Stack your feet on top of each other.',
      'Lift your hips off the ground, creating a straight line.',
      'Hold the position for the prescribed time.',
      'Switch sides and repeat.'
    ]
  },
  {
    id: 'ex-core-003',
    name: 'Crunches',
    muscleGroup: 'Core',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A basic abdominal exercise that targets the upper abs.',
    instructions: [
      'Lie on your back with knees bent and feet flat on the floor.',
      'Place your hands behind your head or crossed over your chest.',
      'Curl your upper body toward your knees, lifting shoulders off the floor.',
      'Hold briefly at the top.',
      'Lower back down with control. Don\'t pull on your neck.'
    ]
  },
  {
    id: 'ex-core-004',
    name: 'Leg Raises',
    muscleGroup: 'Core',
    secondaryMuscles: [],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'Targets the lower abdominals with a leg-lifting movement.',
    instructions: [
      'Lie on your back with legs straight and arms at your sides.',
      'Keeping legs straight, lift them up until they\'re perpendicular to the floor.',
      'Lower them back down slowly, stopping just before they touch the ground.',
      'Keep your lower back pressed into the floor.',
      'For easier version, bend your knees slightly.'
    ]
  },
  {
    id: 'ex-core-005',
    name: 'Russian Twists',
    muscleGroup: 'Core',
    secondaryMuscles: [],
    difficulty: 'Intermediate',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A rotational exercise that targets the obliques and entire core.',
    instructions: [
      'Sit on the floor with knees bent and feet slightly lifted.',
      'Lean back slightly, keeping your back straight.',
      'Clasp your hands together in front of your chest.',
      'Rotate your torso to one side, then the other.',
      'Each twist to both sides counts as one rep.'
    ]
  },
  {
    id: 'ex-core-006',
    name: 'Mountain Climbers',
    muscleGroup: 'Core',
    secondaryMuscles: ['Cardio', 'Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'A dynamic plank exercise that also raises your heart rate.',
    instructions: [
      'Start in a high plank position with hands under shoulders.',
      'Drive one knee toward your chest.',
      'Quickly switch legs, bringing the other knee in.',
      'Continue alternating at a rapid pace.',
      'Keep your hips level and core engaged.'
    ]
  },

  // ===== CARDIO =====
  {
    id: 'ex-cardio-001',
    name: 'Jumping Jacks',
    muscleGroup: 'Cardio',
    secondaryMuscles: ['Legs', 'Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    description: 'A full-body warm-up exercise that elevates heart rate quickly.',
    instructions: [
      'Stand with feet together and arms at your sides.',
      'Jump feet out wide while raising arms overhead.',
      'Jump feet back together while lowering arms.',
      'Repeat at a steady, brisk pace.',
      'Land softly on the balls of your feet.'
    ]
  },
  {
    id: 'ex-cardio-002',
    name: 'Burpees',
    muscleGroup: 'Cardio',
    secondaryMuscles: ['Chest', 'Legs', 'Core'],
    difficulty: 'Advanced',
    equipment: 'Bodyweight',
    timeBased: false,
    description: 'The ultimate full-body conditioning exercise. High intensity, high reward.',
    instructions: [
      'Stand with feet shoulder-width apart.',
      'Drop into a squat and place hands on the floor.',
      'Jump your feet back into a plank position.',
      'Perform a push-up.',
      'Jump feet forward to your hands and explosively jump up.'
    ]
  },
  {
    id: 'ex-cardio-003',
    name: 'High Knees',
    muscleGroup: 'Cardio',
    secondaryMuscles: ['Legs', 'Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    description: 'A running-in-place exercise that builds cardio endurance and leg speed.',
    instructions: [
      'Stand with feet hip-width apart.',
      'Run in place, driving your knees up toward your chest.',
      'Aim to get your knees to hip height.',
      'Pump your arms in sync with your legs.',
      'Maintain a fast, steady pace.'
    ]
  },
  {
    id: 'ex-cardio-004',
    name: 'Jump Rope (simulated)',
    muscleGroup: 'Cardio',
    secondaryMuscles: ['Legs', 'Arms'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    description: 'Simulate jump rope movements for excellent cardio without equipment.',
    instructions: [
      'Stand with feet together, arms at your sides.',
      'Make small circles with your wrists as if holding a rope.',
      'Jump lightly on the balls of your feet.',
      'Keep jumps small and fast.',
      'Stay light on your feet and keep a steady rhythm.'
    ]
  },
  {
    id: 'ex-band-001',
    name: 'Band Chest Press',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders', 'Arms'],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Press a band forward from chest height, anchored behind you.',
    instructions: [
      'Anchor the band behind you at chest height and hold both ends.',
      'Stand in a split stance with hands at chest level.',
      'Press forward until your arms are straight.',
      'Return slowly, keeping tension on the band.'
    ]
  },
  {
    id: 'ex-band-002',
    name: 'Band Chest Fly',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Intermediate',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Open and close your arms against band tension to isolate the chest.',
    instructions: [
      'Anchor the band behind you at chest height.',
      'With slightly bent elbows, open your arms wide.',
      'Bring your hands together in front of your chest.',
      'Control the return.'
    ]
  },
  {
    id: 'ex-band-003',
    name: 'Band Pull-Apart',
    muscleGroup: 'Back',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Pull a band apart at chest height to train the upper back and rear delts.',
    instructions: [
      'Hold the band at shoulder width with straight arms.',
      'Pull the band apart until it touches your chest.',
      'Squeeze your shoulder blades together.',
      'Return slowly.'
    ]
  },
  {
    id: 'ex-band-004',
    name: 'Band Row',
    muscleGroup: 'Back',
    secondaryMuscles: ['Arms'],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Seated or standing row with a band anchored in front of you.',
    instructions: [
      'Anchor the band at waist height in front of you.',
      'Hold both ends with arms extended.',
      'Pull your elbows back, squeezing your shoulder blades.',
      'Extend your arms slowly.'
    ]
  },
  {
    id: 'ex-band-005',
    name: 'Band Lat Pulldown',
    muscleGroup: 'Back',
    secondaryMuscles: ['Arms'],
    difficulty: 'Intermediate',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Pull a high-anchored band down to your chest to train the lats.',
    instructions: [
      'Anchor the band overhead.',
      'Kneel or stand and grip the band with arms up.',
      'Pull your elbows down to your sides.',
      'Return with control.'
    ]
  },
  {
    id: 'ex-band-006',
    name: 'Band Overhead Press',
    muscleGroup: 'Shoulders',
    secondaryMuscles: ['Arms'],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Stand on a band and press it overhead.',
    instructions: [
      'Stand on the band with feet shoulder-width apart.',
      'Hold the ends at shoulder height.',
      'Press overhead until your arms are straight.',
      'Lower back to your shoulders.'
    ]
  },
  {
    id: 'ex-band-007',
    name: 'Band Lateral Raise',
    muscleGroup: 'Shoulders',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Raise your arms to the sides against band tension.',
    instructions: [
      'Stand on the band, holding the ends at your sides.',
      'Raise your arms out to shoulder height.',
      'Pause, then lower slowly.'
    ]
  },
  {
    id: 'ex-band-008',
    name: 'Band Face Pull',
    muscleGroup: 'Shoulders',
    secondaryMuscles: ['Back'],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Pull a band toward your face to train the rear delts and upper back.',
    instructions: [
      'Anchor the band at face height.',
      'Pull the ends toward your face, elbows high.',
      'Squeeze your shoulder blades.',
      'Return slowly.'
    ]
  },
  {
    id: 'ex-band-009',
    name: 'Band Bicep Curl',
    muscleGroup: 'Arms',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Curl a band while standing on it.',
    instructions: [
      'Stand on the band, holding the ends with palms forward.',
      'Curl your hands to your shoulders.',
      'Lower slowly, keeping elbows by your sides.'
    ]
  },
  {
    id: 'ex-band-010',
    name: 'Band Tricep Pushdown',
    muscleGroup: 'Arms',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Push a high-anchored band down to train the triceps.',
    instructions: [
      'Anchor the band above head height.',
      'Hold the ends with elbows by your sides.',
      'Extend your arms down fully.',
      'Return with control.'
    ]
  },
  {
    id: 'ex-band-011',
    name: 'Banded Squat',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Squat with a band around the thighs or under your feet.',
    instructions: [
      'Place the band above your knees or under your feet.',
      'Lower into a squat, pushing your knees out.',
      'Drive through your heels to stand.'
    ]
  },
  {
    id: 'ex-band-012',
    name: 'Banded Glute Bridge',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Glute bridge with a band above the knees.',
    instructions: [
      'Lie on your back with a band above your knees.',
      'Drive your hips up, pushing your knees out.',
      'Squeeze at the top, then lower slowly.'
    ]
  },
  {
    id: 'ex-band-013',
    name: 'Banded Lateral Walk',
    muscleGroup: 'Legs',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Side steps with a band around the thighs or ankles.',
    instructions: [
      'Place the band above your knees and sit into a quarter squat.',
      'Step sideways, keeping tension on the band.',
      'Take equal steps each way.'
    ]
  },
  {
    id: 'ex-band-014',
    name: 'Band Pallof Press',
    muscleGroup: 'Core',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Intermediate',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Resist rotation while pressing a band away from your chest.',
    instructions: [
      'Anchor the band at chest height beside you.',
      'Hold it at your chest and step away for tension.',
      'Press straight out, resisting the pull.',
      'Return to your chest.'
    ]
  },
  {
    id: 'ex-band-015',
    name: 'Band Woodchop',
    muscleGroup: 'Core',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Intermediate',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Rotate and pull a band diagonally across your body.',
    instructions: [
      'Anchor the band high on one side.',
      'Pull it diagonally across your body to the opposite hip.',
      'Rotate through your torso, then return slowly.'
    ]
  },
  {
    id: 'ex-band-016',
    name: 'Band Pull-Through',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Back'],
    difficulty: 'Intermediate',
    equipment: 'Resistance Band',
    timeBased: false,
    description: 'Hip hinge with a low-anchored band behind you.',
    instructions: [
      'Anchor the band low and face away from it.',
      'Hold it between your legs and hinge at the hips.',
      'Drive your hips forward to stand tall.'
    ]
  },
  {
    id: 'ex-barbell-001',
    name: 'Barbell Bench Press',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders', 'Arms'],
    difficulty: 'Intermediate',
    equipment: 'Barbell',
    timeBased: false,
    description: 'Press a barbell from your chest while lying on a bench.',
    instructions: [
      'Lie on the bench with eyes under the bar.',
      'Lower the bar to your chest.',
      'Press up until your arms are straight.'
    ]
  },
  {
    id: 'ex-barbell-002',
    name: 'Barbell Back Squat',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Intermediate',
    equipment: 'Barbell',
    timeBased: false,
    description: 'Squat with a barbell on your upper back.',
    instructions: [
      'Set the bar on your upper back.',
      'Squat until your thighs are parallel.',
      'Drive up through your heels.'
    ]
  },
  {
    id: 'ex-barbell-003',
    name: 'Barbell Deadlift',
    muscleGroup: 'Back',
    secondaryMuscles: ['Legs'],
    difficulty: 'Advanced',
    equipment: 'Barbell',
    timeBased: false,
    description: 'Lift a barbell from the floor to standing.',
    instructions: [
      'Stand with the bar over mid-foot.',
      'Hinge down and grip the bar.',
      'Drive through the floor to stand tall.',
      'Lower with control.'
    ]
  },
  {
    id: 'ex-barbell-004',
    name: 'Barbell Overhead Press',
    muscleGroup: 'Shoulders',
    secondaryMuscles: ['Arms'],
    difficulty: 'Intermediate',
    equipment: 'Barbell',
    timeBased: false,
    description: 'Press a barbell overhead from shoulder height.',
    instructions: [
      'Hold the bar at shoulder height.',
      'Press overhead, moving your head through.',
      'Lower to your shoulders.'
    ]
  },
  // ===== MOBILITY (rest-day stretches) =====
  {
    id: 'ex-mobility-001',
    name: 'Cat-Cow',
    muscleGroup: 'Back',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'A gentle spine warm-up that moves between rounding and arching.',
    instructions: [
      'Start on hands and knees.',
      'Inhale, drop your belly and lift your chest.',
      'Exhale, round your back and tuck your chin.',
      'Flow slowly between the two shapes.'
    ]
  },
  {
    id: 'ex-mobility-002',
    name: "Child's Pose",
    muscleGroup: 'Back',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'A resting stretch for the back, hips and shoulders.',
    instructions: [
      'Kneel and sit back toward your heels.',
      'Reach your arms forward on the floor.',
      'Rest your forehead down and breathe slowly.'
    ]
  },
  {
    id: 'ex-mobility-003',
    name: 'Hamstring Stretch',
    muscleGroup: 'Legs',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Lengthens the back of the thigh.',
    instructions: [
      'Sit with one leg straight and the other bent.',
      'Hinge forward from the hips with a long back.',
      'Hold, then switch legs.'
    ]
  },
  {
    id: 'ex-mobility-004',
    name: 'Hip Flexor Stretch',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Opens the front of the hips, tight from sitting.',
    instructions: [
      'Kneel on one knee with the other foot forward.',
      'Tuck your tailbone and shift your weight forward.',
      'Hold, then switch sides.'
    ]
  },
  {
    id: 'ex-mobility-005',
    name: 'Quad Stretch',
    muscleGroup: 'Legs',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Stretches the front of the thigh.',
    instructions: [
      'Stand tall and hold onto a wall if needed.',
      'Bend one knee and hold your ankle behind you.',
      'Keep your knees together and hold, then switch.'
    ]
  },
  {
    id: 'ex-mobility-006',
    name: 'Doorway Chest Stretch',
    muscleGroup: 'Chest',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Opens a tight chest after pressing or desk work.',
    instructions: [
      'Stand in a doorway with your forearm on the frame.',
      'Step one foot through until you feel a stretch.',
      'Hold, then switch arms.'
    ]
  },
  {
    id: 'ex-mobility-007',
    name: 'Cross-body Shoulder Stretch',
    muscleGroup: 'Shoulders',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Stretches the back of the shoulder.',
    instructions: [
      'Bring one arm across your chest.',
      'Hold it with your other hand.',
      'Keep your shoulders down and hold, then switch.'
    ]
  },
  {
    id: 'ex-mobility-008',
    name: 'Thread the Needle',
    muscleGroup: 'Back',
    secondaryMuscles: ['Shoulders'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Rotates and releases the upper back.',
    instructions: [
      'Start on hands and knees.',
      'Slide one arm under your body, palm up.',
      'Rest your shoulder on the floor and hold, then switch.'
    ]
  },
  {
    id: 'ex-mobility-009',
    name: 'Pigeon Pose',
    muscleGroup: 'Legs',
    secondaryMuscles: ['Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'A deep hip and glute stretch.',
    instructions: [
      'From hands and knees, bring one knee forward behind your wrist.',
      'Slide the other leg back and lower your hips.',
      'Fold forward gently and hold, then switch.'
    ]
  },
  {
    id: 'ex-mobility-010',
    name: "World's Greatest Stretch",
    muscleGroup: 'Legs',
    secondaryMuscles: ['Back','Core'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'A flowing stretch for hips, hamstrings and upper back.',
    instructions: [
      'Step into a long lunge with your hands on the floor.',
      'Rotate your chest and reach one arm to the sky.',
      'Return and switch sides.'
    ]
  },
  {
    id: 'ex-mobility-011',
    name: 'Neck Rolls',
    muscleGroup: 'Shoulders',
    secondaryMuscles: [],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Releases tension in the neck and upper shoulders.',
    instructions: [
      'Sit or stand tall with relaxed shoulders.',
      'Tilt your ear toward one shoulder.',
      'Roll slowly forward and to the other side.'
    ]
  },
  {
    id: 'ex-mobility-012',
    name: 'Cobra Stretch',
    muscleGroup: 'Core',
    secondaryMuscles: ['Back'],
    difficulty: 'Beginner',
    equipment: 'Bodyweight',
    timeBased: true,
    mobility: true,
    description: 'Gently stretches the abs and front of the body.',
    instructions: [
      'Lie face down with hands under your shoulders.',
      'Press up and lift your chest, hips on the floor.',
      'Look forward and breathe, then lower.'
    ]
  }
];

export function getAllExercises() {
  const customExercises = getCustomExercises();
  return [...DEFAULT_EXERCISES, ...customExercises];
}

export function getExerciseById(id) {
  return getAllExercises().find(ex => ex.id === id);
}

export function getExercisesByMuscleGroup(group) {
  return getAllExercises().filter(ex => ex.muscleGroup === group);
}

export function getExercisesByDifficulty(difficulty) {
  return getAllExercises().filter(ex => ex.difficulty === difficulty);
}

export function getExercisesByEquipment(equipment) {
  return getAllExercises().filter(ex => ex.equipment === equipment);
}

export function searchExercises(query) {
  const q = query.toLowerCase();
  return getAllExercises().filter(ex =>
    ex.name.toLowerCase().includes(q) ||
    ex.muscleGroup.toLowerCase().includes(q) ||
    ex.equipment.toLowerCase().includes(q)
  );
}
