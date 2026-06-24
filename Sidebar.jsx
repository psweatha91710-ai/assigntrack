export default function Sidebar({ active, onChange }) {
  const nav = [
    { id: 'dashboard', icon: '⊞', label: 'Dashboard' },
    { id: 'assignments', icon: '📋', label: 'Assignments' },
    { id: 'students', icon: '👥', label: 'Students' },
    { id: 'submissions', icon: '✅', label: 'Submissions' },
  ]
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="sidebar-logo">AT</div>
        <div>
          <div className="sidebar-name">AssignTrack</div>
          <div className="sidebar-dept">Dept. Portal</div>
        </div>
      </div>
      <nav className="sidebar-nav">
        {nav.map(n => (
          <button
            key={n.id}
            className={`nav-item ${active === n.id ? 'nav-active' : ''}`}
            onClick={() => onChange(n.id)}
          >
            <span className="nav-icon">{n.icon}</span>
            <span className="nav-label">{n.label}</span>
            {active === n.id && <span className="nav-indicator" />}
          </button>
        ))}
      </nav>
      <div className="sidebar-footer">
        <div className="sidebar-version">v2.0 • Supabase</div>
      </div>
    </aside>
  )
}
