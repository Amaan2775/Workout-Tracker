import { useMemo } from 'react';
import { useUI } from '../context/UIContext.jsx';
import { useData } from '../lib/useData.js';
import { getExerciseById } from '../data/exerciseLibrary.js';
import { ThemeToggle } from '../components/Shell.jsx';
import Icon from '../components/Icon.jsx';
import ChartCanvas from '../components/ChartCanvas.jsx';
import { miniRadarConfig } from '../lib/chartConfigs.js';
import { formatDate, formatDuration, timeAgo } from '../lib/format.js';
import {
  calculateStreak, getLastWeekSessions, getPRsLastMonth, getPRsThisMonth, getRecentSessions,
  getThisWeekSessions, pickNextRoutine, weekOfYear
} from '../lib/stats.js';

const delta = (cur, prev, label) => `${cur - prev > 0 ? '+' : ''}${cur - prev} vs ${label}`;

function UpNext({ routines, sessions }) {
  const { setPage } = useUI();
  const next = pickNextRoutine(routines, sessions);

  let title = 'No routine yet';
  let eyebrow = 'Today';
  let meta = <span>Create a routine to plan your sessions.</span>;
  let bar = null;

  if (next) {
    const slots = next.routine.exercises || [];
    const totalSets = slots.reduce((sum, e) => sum + (e.sets || 0), 0);
    const groups = {};
    slots.forEach(e => {
      const ex = getExerciseById(e.exerciseId);
      if (ex) groups[ex.muscleGroup] = (groups[ex.muscleGroup] || 0) + (e.sets || 1);
    });
    const total = Object.values(groups).reduce((a, b) => a + b, 0);

    title = next.routine.name;
    eyebrow = next.lastDone ? `Up next · last done ${timeAgo(new Date(next.lastDone).toISOString())}` : 'Up next';
    meta = (
      <>
        <span><span className="mono">{slots.length}</span> exercises</span>
        <span><span className="mono">{totalSets}</span> sets</span>
      </>
    );
    if (total) {
      bar = (
        <div className="muscle-bar">
          {Object.entries(groups).map(([g, n]) => (
            <span key={g} title={g} style={{ width: `${(n / total) * 100}%`, background: `var(--m-${g.toLowerCase()})` }} />
          ))}
        </div>
      );
    }
  }

  return (
    <div className="today-card" id="today-workout-card">
      <div>
        <div className="today-eyebrow">{eyebrow}</div>
        <h3 className="today-title">{title}</h3>
        <p className="today-meta">{meta}</p>
        {bar}
      </div>
      <button className="btn btn-primary btn-lg" onClick={() => setPage('workouts')}>
        <Icon name="play" /> Start workout
      </button>
    </div>
  );
}

function Heatmap({ sessions }) {
  const cells = useMemo(() => {
    const dayTimes = sessions.map(s => { const d = new Date(s.date); d.setHours(0, 0, 0, 0); return d.getTime(); });
    const weeks = 12;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(today.getDate() - weeks * 7 + today.getDay() + 1);

    const out = [];
    for (let w = 0; w < weeks; w++) {
      for (let d = 0; d < 7; d++) {
        const date = new Date(start);
        date.setDate(start.getDate() + w * 7 + d);
        const future = date > today;
        let level = 0;
        let title = date.toDateString();
        if (!future) {
          const t = date.getTime();
          const count = dayTimes.filter(x => x === t).length;
          if (count > 0) {
            level = count > 3 ? 4 : count;
            const names = sessions.filter(s => { const sd = new Date(s.date); sd.setHours(0, 0, 0, 0); return sd.getTime() === t; })
              .map(s => s.routineName).join(', ');
            title = `${formatDate(date.toISOString())} — ${names}`;
          }
        }
        out.push({ key: `${w}-${d}`, level, title, future });
      }
    }
    return out;
  }, [sessions]);

  return (
    <>
      <div className="heatmap-container">
        <div className="heatmap-grid">
          {cells.map(c => (
            <div key={c.key} className={`heatmap-cell level-${c.level}`} style={c.future ? { opacity: 0.2 } : undefined}>
              {!c.future && <div className="heatmap-tooltip">{c.title}</div>}
            </div>
          ))}
        </div>
      </div>
      <div className="heatmap-legend">
        <span>Less</span>
        {[0, 1, 2, 3, 4].map(l => <div key={l} className={`heatmap-legend-cell heatmap-cell level-${l}`} />)}
        <span>More</span>
      </div>
    </>
  );
}

export default function Dashboard() {
  const data = useData();
  const { sessions, routines } = data;
  const now = new Date();

  const thisWeek = getThisWeekSessions(sessions);
  const prsMonth = getPRsThisMonth(sessions);
  const streak = calculateStreak(sessions);
  const recent = getRecentSessions(sessions, 5);

  return (
    <section id="page-dashboard" className="page-view active">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {now.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })} · Week {weekOfYear(now)}
          </p>
        </div>
        <div className="flex items-center gap-md">
          {streak > 0 && (
            <span className="badge badge-streak"><Icon name="flame" /><span>{streak}-day streak</span></span>
          )}
          <ThemeToggle id="theme-toggle-btn" />
        </div>
      </div>

      <UpNext routines={routines} sessions={sessions} />

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-value">{sessions.length}</div>
          <div className="stat-label">Total workouts</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{thisWeek}</div>
          <div className="stat-label">This week</div>
          <div className={`stat-delta ${thisWeek > getLastWeekSessions(sessions) ? 'up' : ''}`}>
            {delta(thisWeek, getLastWeekSessions(sessions), 'last week')}
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{streak}</div>
          <div className="stat-label">Current streak</div>
        </div>
        <div className="stat-card">
          <div className="stat-value">{prsMonth}</div>
          <div className="stat-label">PRs this month</div>
          <div className={`stat-delta ${prsMonth > getPRsLastMonth(sessions) ? 'up' : ''}`}>
            {delta(prsMonth, getPRsLastMonth(sessions), 'last month')}
          </div>
        </div>
      </div>

      <div className="two-col mb-xl">
        <div className="card-static">
          <div className="card-header"><h3 className="card-title">Consistency</h3></div>
          <Heatmap sessions={sessions} />
        </div>
        <div className="card-static">
          <div className="card-header"><h3 className="card-title">Muscle focus this week</h3></div>
          <ChartCanvas height={220} build={(c) => miniRadarConfig(c, sessions)} deps={[sessions]} />
        </div>
      </div>

      <div className="card-static">
        <div className="card-header"><h3 className="card-title">Recent activity</h3></div>
        <div className="activity-feed">
          {recent.length === 0 && (
            <p className="text-secondary text-sm" style={{ padding: 'var(--space-lg)' }}>
              No activity yet. Completed workouts appear here.
            </p>
          )}
          {recent.map(s => (
            <div className="activity-item" key={s.id}>
              <div className="activity-dot" />
              <div className="activity-date">{timeAgo(s.date)}</div>
              <div className="activity-title">{s.routineName || 'Custom Workout'}</div>
              <div className="activity-meta">
                {formatDuration(s.duration || 0)} · {s.exercises.length} exercises
                {s.prs && s.prs.length > 0 && <span className="pr-mark">{s.prs.length} PR{s.prs.length > 1 ? 's' : ''}</span>}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
