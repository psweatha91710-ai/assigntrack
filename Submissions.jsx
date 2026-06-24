import { useState, useEffect } from 'react'
import { useSubmissions } from '../hooks/useSubmissions'

const STATUS_CFG = {
  Submitted: { color: '#10b981', bg: 'rgba(16,185,129,0.1)', border: 'rgba(16,185,129,0.3)' },
  Pending:   { color: '#fbbf24', bg: 'rgba(251,191,36,0.1)',  border: 'rgba(251,191,36,0.3)'  },
  Late:      { color: '#f87171', bg: 'rgba(248,113,113,0.1)', border: 'rgba(248,113,113,0.3)' },
}

export default function Submissions({ assignments, students, showToast, onRefresh }) {
  const { upsertSubmission } = useSubmissions()
  const [selectedAssignment, setSelectedAssignment] = useState('')
  const [subs, setSubs] = useState({})
  const [notes, setNotes] = useState({})
  const [saving, setSaving] = useState(null)
  const [search, setSearch] = useState('')

  const assignment = assignments.find(a => a.id === selectedAssignment)

  useEffect(() => {
    if (assignment) {
      const map = {}; const nmap = {}
      ;(assignment.submissions || []).forEach(s => {
        map[s.student_id] = s.status
        nmap[s.student_id] = s.notes || ''
      })
      setSubs(map); setNotes(nmap)
    }
  }, [selectedAssignment, assignment])

  const handleStatus = async (studentId, status) => {
    if (!selectedAssignment) return
    setSaving(studentId)
    try {
      await upsertSubmission({ assignment_id: selectedAssignment, student_id: studentId, status, notes: notes[studentId] || '' })
      setSubs(p => ({ ...p, [studentId]: status }))
      showToast(`Marked as ${status}`, status === 'Late' ? 'error' : status === 'Pending' ? 'info' : 'success')
      onRefresh()
    } catch(err) { showToast(err.message, 'error') }
    setSaving(null)
  }

  const handleNotes = async (studentId) => {
    if (!selectedAssignment) return
    setSaving(studentId + '_notes')
    try {
      await upsertSubmission({ assignment_id: selectedAssignment, student_id: studentId, status: subs[studentId] || 'Pending', notes: notes[studentId] || '' })
      showToast('Notes saved', 'success')
      onRefresh()
    } catch(err) { showToast(err.message, 'error') }
    setSaving(null)
  }

  const filteredStudents = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase())
  )

  const counts = {
    Submitted: Object.values(subs).filter(v => v === 'Submitted').length,
    Pending:   students.filter(s => !subs[s.id] || subs[s.id] === 'Pending').length,
    Late:      Object.values(subs).filter(v => v === 'Late').length,
  }

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">Submissions</h1><p className="page-sub">Track per-student submission status</p></div>
      </div>

      <div className="card" style={{marginBottom:'12px'}}>
        <div className="field" style={{padding:'14px 14px'}}>
          <label style={{marginBottom:6,display:'block',fontSize:'11px',fontWeight:700,color:'#6b7280',textTransform:'uppercase',letterSpacing:'0.06em'}}>
            Select Assignment
          </label>
          <select className="filter-select w-full" value={selectedAssignment} onChange={e=>setSelectedAssignment(e.target.value)}>
            <option value="">— Choose an assignment —</option>
            {assignments.map(a=>(
              <option key={a.id} value={a.id}>{a.title} ({a.subject})</option>
            ))}
          </select>
        </div>
      </div>

      {!selectedAssignment ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon">📝</div>
            <h3>Select an assignment</h3>
            <p>Choose an assignment above to manage student submissions.</p>
          </div>
        </div>
      ) : (
        <>
          <div className="sub-stats-row">
            {Object.entries(counts).map(([k,v]) => {
              const c = STATUS_CFG[k]
              return (
                <div key={k} className="sub-stat" style={{borderColor: c.border, background: c.bg}}>
                  <span className="sub-stat-num" style={{color: c.color}}>{v}</span>
                  <span className="sub-stat-label" style={{color: c.color}}>{k}</span>
                </div>
              )
            })}
          </div>

          <div className="card">
            <div className="card-toolbar">
              <input className="search-input" placeholder="Search students..." value={search} onChange={e=>setSearch(e.target.value)} />
              <span className="result-count">{filteredStudents.length}</span>
            </div>

            {/* Desktop table */}
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr><th>#</th><th>Student</th><th>Roll No</th><th>Dept</th><th>Status</th><th>Notes</th><th></th></tr>
                </thead>
                <tbody>
                  {filteredStudents.map((s, i) => {
                    const status = subs[s.id] || 'Pending'
                    const cfg = STATUS_CFG[status]
                    return (
                      <tr key={s.id} className="table-row">
                        <td className="td-idx">{i+1}</td>
                        <td>
                          <div className="student-name-cell">
                            <div className="avatar">{s.name.charAt(0)}</div>
                            <div>
                              <div className="fw-600 c-white">{s.name}</div>
                              <div className="c-muted fs-12">{s.year}</div>
                            </div>
                          </div>
                        </td>
                        <td><span className="mono-chip">{s.roll_number}</span></td>
                        <td><span className="dept-chip">{s.department}</span></td>
                        <td>
                          <div className="status-btn-group">
                            {['Submitted','Pending','Late'].map(st => (
                              <button
                                key={st}
                                className="status-toggle"
                                style={status===st ? {background:cfg.color,color:'#0f172a',fontWeight:700,border:`1px solid ${cfg.color}`} : {}}
                                onClick={() => handleStatus(s.id, st)}
                                disabled={saving===s.id}
                              >{st}</button>
                            ))}
                          </div>
                        </td>
                        <td>
                          <input className="notes-input" placeholder="Add notes..." value={notes[s.id] || ''} onChange={e=>setNotes(p=>({...p,[s.id]:e.target.value}))} />
                        </td>
                        <td>
                          <button className="btn-save-sm" onClick={()=>handleNotes(s.id)} disabled={saving===s.id+'_notes'}>
                            {saving===s.id+'_notes' ? '…' : '💾'}
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>

            {/* Mobile card list */}
            <div className="mobile-card-list">
              {filteredStudents.map(s => {
                const status = subs[s.id] || 'Pending'
                const cfg = STATUS_CFG[status]
                return (
                  <div key={s.id} className="mobile-card">
                    <div className="mobile-card-header">
                      <div className="student-name-cell">
                        <div className="avatar">{s.name.charAt(0)}</div>
                        <div>
                          <div className="mobile-card-title">{s.name}</div>
                          <span className="mono-chip">{s.roll_number}</span>
                        </div>
                      </div>
                      <span style={{
                        padding:'4px 10px', borderRadius:'20px', fontSize:'11px', fontWeight:700,
                        color: cfg.color, background: cfg.bg, border:`1px solid ${cfg.border}`,
                        whiteSpace:'nowrap'
                      }}>{status}</span>
                    </div>

                    <div className="mobile-card-meta">
                      <span className="dept-chip">{s.department}</span>
                      <span className="year-chip">{s.year}</span>
                    </div>

                    {/* Status buttons */}
                    <div style={{display:'flex',gap:'6px'}}>
                      {['Submitted','Pending','Late'].map(st => {
                        const c = STATUS_CFG[st]
                        const isActive = status === st
                        return (
                          <button
                            key={st}
                            onClick={() => handleStatus(s.id, st)}
                            disabled={saving===s.id}
                            style={{
                              flex:1, padding:'8px 4px', borderRadius:'8px',
                              border: `1px solid ${isActive ? c.color : '#1e2d3d'}`,
                              background: isActive ? c.bg : 'transparent',
                              color: isActive ? c.color : '#4b5563',
                              fontSize:'11px', fontWeight: isActive ? 700 : 500,
                              cursor:'pointer', transition:'all 0.15s'
                            }}
                          >{st}</button>
                        )
                      })}
                    </div>

                    {/* Notes row */}
                    <div style={{display:'flex',gap:'6px',alignItems:'center'}}>
                      <input
                        className="search-input"
                        placeholder="Notes..."
                        value={notes[s.id] || ''}
                        onChange={e=>setNotes(p=>({...p,[s.id]:e.target.value}))}
                        style={{flex:1,minWidth:0}}
                      />
                      <button
                        className="btn-save-sm"
                        onClick={()=>handleNotes(s.id)}
                        disabled={saving===s.id+'_notes'}
                        style={{padding:'8px 12px',flexShrink:0}}
                      >
                        {saving===s.id+'_notes' ? '…' : '💾'}
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        </>
      )}
    </div>
  )
}
