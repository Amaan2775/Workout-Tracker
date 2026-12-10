import { useUI } from '../context/UIContext.jsx';
import Icon from './Icon.jsx';

const NAV = [
  { page: 'dashboard', icon: 'home', label: 'Dashboard', short: 'Home' },
  { page: 'workouts', icon: 'clipboard-list', label: 'Workouts', short: 'Workouts' },
  { page: 'library', icon: 'book-open', label: 'Library', short: 'Library' },
  { page: 'progress', icon: 'bar-chart', label: 'Progress', short: 'Progress' },
  { page: 'settings', icon: 'settings', label: 'Settings', short: 'Settings' }
];

export function ThemeToggle({ id }) {
  const { theme, toggleTheme } = useUI();
  return (
    <button className="theme-toggle" id={id} title="Change theme" aria-label="Change theme" onClick={toggleTheme}>
      <Icon name={theme === 'oat' ? 'sun' : 'moon'} />
    </button>
  );
}

export function Sidebar() {
  const { page, setPage } = useUI();
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon"><Icon name="dumbbell" /></div>
          <span className="sidebar-logo-text">Workout Tracker</span>
        </div>
      </div>
      <nav className="sidebar-nav" aria-label="Main">
        {NAV.map(n => (
          <button key={n.page} className={`sidebar-nav-item ${page === n.page ? 'active' : ''}`}
            data-page={n.page} onClick={() => setPage(n.page)} aria-current={page === n.page ? 'page' : undefined}>
            <Icon name={n.icon} />
            <span>{n.label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-footer"><ThemeToggle id="sidebar-theme-toggle" /></div>
    </aside>
  );
}

export function BottomNav() {
  const { page, setPage } = useUI();
  return (
    <nav className="bottom-nav" aria-label="Main">
      <div className="bottom-nav-inner">
        {NAV.map(n => (
          <button key={n.page} className={`bottom-nav-item ${page === n.page ? 'active' : ''}`}
            data-page={n.page} onClick={() => setPage(n.page)}>
            <Icon name={n.icon} />
            <span>{n.short}</span>
          </button>
        ))}
      </div>
    </nav>
  );
}
