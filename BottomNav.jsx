export default function BottomNav({ active, onChange }) {
  const nav = [
    { id: 'dashboard',   icon: '⊞', label: 'Home' },
    { id: 'assignments', icon: '📋', label: 'Assignments' },
    { id: 'students',    icon: '👥', label: 'Students' },
    { id: 'submissions', icon: '✅', label: 'Submissions' },
  ]
  return (
    <nav className="bottom-nav">
      {nav.map(n => (
        <button
          key={n.id}
          className={`bottom-nav-item ${active === n.id ? 'bottom-nav-active' : ''}`}
          onClick={() => onChange(n.id)}
        >
          <span className="bottom-nav-icon">{n.icon}</span>
          <span className="bottom-nav-label">{n.label}</span>
          {active === n.id && <span className="bottom-nav-pip" />}
        </button>
      ))}
    </nav>
  )
}
