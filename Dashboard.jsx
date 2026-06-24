export default function Dashboard({ assignments, students }) {
  const totalAssignments = assignments.length
  const totalStudents = students.length

  const allSubs = assignments.flatMap(a => a.submissions || [])
  const submitted = allSubs.filter(s => s.status === 'Submitted').length
  const late      = allSubs.filter(s => s.status === 'Late').length
  const pending   = allSubs.filter(s => s.status === 'Pending').length

  const today = new Date().toISOString().split('T')[0]
  const dueToday = assignments.filter(a => a.due_date === today).length
  const overdue  = assignments.filter(a => a.due_date < today).length

  const stats = [
    { label: 'Total Assignments', value: totalAssignments, icon: '📋', color: '#818cf8' },
    { label: 'Total Students',    value: totalStudents,    icon: '👥', color: '#34d399' },
    { label: 'Submitted',         value: submitted,        icon: '✓',  color: '#10b981' },
    { label: 'Pending',           value: pending,          icon: '◷',  color: '#fbbf24' },
    { label: 'Late',              value: late,             icon: '⚠',  color: '#f87171' },
    { label: 'Due Today',         value: dueToday,         icon: '📅', color: '#a78bfa' },
  ]

  const recent = [...assignments]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 5)

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-sub">Overview of all assignments and submissions</p>
        </div>
        <div className="page-date">{new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</div>
      </div>

      <div className="stats-grid">
        {stats.map(s => (
          <div key={s.label} className="stat-card" style={{'--c': s.color}}>
            <div className="stat-top">
              <span className="stat-icon-d">{s.icon}</span>
              <span className="stat-val" style={{color: s.color}}>{s.value}</span>
            </div>
            <div className="stat-lbl">{s.label}</div>
            <div className="stat-glow" style={{background: s.color}} />
          </div>
        ))}
      </div>

      <div className="dash-grid">
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Recent Assignments</h3>
          </div>
          {recent.length === 0 ? (
            <div className="empty-sm">No assignments yet</div>
          ) : (
            <div className="recent-list">
              {recent.map(a => {
                const isOverdue = a.due_date < today
                const subCount = (a.submissions || []).length
                return (
                  <div key={a.id} className="recent-item">
                    <div className="recent-left">
                      <div className="recent-dot" style={{background: isOverdue ? '#f87171' : '#34d399'}} />
                      <div>
                        <div className="recent-title">{a.title}</div>
                        <div className="recent-meta">{a.subject} • {subCount} submissions</div>
                      </div>
                    </div>
                    <div className="recent-date" style={{color: isOverdue ? '#f87171' : '#6b7280'}}>
                      {new Date(a.due_date + 'T00:00:00').toLocaleDateString('en-IN', {day:'2-digit',month:'short'})}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header"><h3 className="card-title">Submission Breakdown</h3></div>
          <div className="breakdown-list">
            {[
              { label: 'Submitted', val: submitted, color: '#10b981' },
              { label: 'Pending',   val: pending,   color: '#fbbf24' },
              { label: 'Late',      val: late,       color: '#f87171' },
            ].map(b => {
              const total = submitted + pending + late || 1
              const pct = Math.round((b.val / total) * 100)
              return (
                <div key={b.label} className="breakdown-item">
                  <div className="breakdown-top">
                    <span style={{color: b.color, fontWeight: 600}}>{b.label}</span>
                    <span style={{color: '#9ca3af'}}>{b.val} ({pct}%)</span>
                  </div>
                  <div className="breakdown-track">
                    <div className="breakdown-fill" style={{width: `${pct}%`, background: b.color}} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </div>
  )
}
