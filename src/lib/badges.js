// Milestone badges. Nothing is stored: they are worked out from sessions and weight log,
// so existing users get the ones they already earned.
import { activeWeeks, calculateLongestStreak } from './stats.js';
import { totalPRs } from './profileStats.js';


export const BADGES = [
  { id: 'w1', icon: 'play', title: 'First workout', text: 'Finish your first workout', target: 1, metric: 'workouts' },
  { id: 'w10', icon: 'dumbbell', title: '10 workouts', text: 'Finish 10 workouts', target: 10, metric: 'workouts' },
  { id: 'w25', icon: 'dumbbell', title: '25 workouts', text: 'Finish 25 workouts', target: 25, metric: 'workouts' },
  { id: 'w50', icon: 'dumbbell', title: '50 workouts', text: 'Finish 50 workouts', target: 50, metric: 'workouts' },
  { id: 'w100', icon: 'dumbbell', title: '100 workouts', text: 'Finish 100 workouts', target: 100, metric: 'workouts' },
  { id: 'pr1', icon: 'trophy', title: 'First record', text: 'Set a personal record', target: 1, metric: 'prs' },
  { id: 'pr10', icon: 'trophy', title: '10 records', text: 'Set 10 personal records', target: 10, metric: 'prs' },
  { id: 'streak3', icon: 'flame', title: '3-day streak', text: 'Train 3 days in a row (one rest day allowed)', target: 3, metric: 'streak' },
  { id: 'streak7', icon: 'flame', title: '7-day streak', text: 'Train 7 days in a row (one rest day allowed)', target: 7, metric: 'streak' },
  { id: 'weeks4', icon: 'calendar', title: '4 active weeks', text: 'Train in 4 different weeks', target: 4, metric: 'weeks' },
  { id: 'weeks12', icon: 'calendar', title: '12 active weeks', text: 'Train in 12 different weeks', target: 12, metric: 'weeks' },
  { id: 'sets100', icon: 'layers', title: '100 sets', text: 'Complete 100 sets', target: 100, metric: 'sets' },
  { id: 'sets500', icon: 'layers', title: '500 sets', text: 'Complete 500 sets', target: 500, metric: 'sets' },
  { id: 'hours10', icon: 'clock', title: '10 hours', text: 'Train for 10 hours in total', target: 10, metric: 'hours' },
  { id: 'weigh1', icon: 'heart-pulse', title: 'Weighed in', text: 'Log your weight', target: 1, metric: 'weighIns' }
];

function metrics({ sessions, bodyProgress }) {
  return {
    workouts: sessions.length,
    prs: totalPRs(sessions),
    streak: calculateLongestStreak(sessions),
    weeks: activeWeeks(sessions),
    sets: sessions.reduce((n, s) => n + s.exercises.reduce((m, e) => m + (e.sets || []).length, 0), 0),
    hours: Math.floor(sessions.reduce((n, s) => n + (s.duration || 0), 0) / 3600),
    weighIns: (bodyProgress || []).length
  };
}

export function evaluateBadges(data) {
  const m = metrics(data);
  return BADGES.map(b => ({ ...b, value: Math.min(m[b.metric], b.target), done: m[b.metric] >= b.target }));
}

export const earnedBadgeIds = (data) => new Set(evaluateBadges(data).filter(b => b.done).map(b => b.id));
