import { useState } from 'react'

const SUBJECTS = ['Computer Science','Mathematics','Electronics','Physics','Chemistry','Mechanical','English','Other']
const PRIORITIES = ['High','Medium','Low']

const today = () => new Date().toISOString().split('T')[0]
const fmtDate = d => new Date(d+'T00:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short',year:'numeric'})
const daysInfo = d => {
  const diff = Math.round((new Date(d+'T00:00:00') - new Date(today()+'T00:00:00')) / 86400000)
  if (diff === 0) return { label: 'Due Today', color: '#fbbf24' }
  if (diff < 0)  return { label: `${Math.abs(diff)}d overdue`, color: '#f87171' }
  if (diff <= 3) return { label: `${diff}d left`, color: '#34d399' }
  return { label: `${diff}d left`, color: '#6b7280' }
}
const PCFG = {
  High:   { color:'#f87171', bg:'rgba(248,113,113,0.1)' },
  Medium: { color:'#fbbf24', bg:'rgba(251,191,36,0.1)' },
  Low:    { color:'#818cf8', bg:'rgba(129,140,248,0.1)' }
}

export default function Assignments({ assignments, loading, onAdd, onDelete, showToast }) {
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [form, setForm] = useState({ title:'', subject:SUBJECTS[0], due_date:'', priority:'Medium', description:'' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k,v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:''})) }

  const validate = () => {
    const e = {}
    if (!form.title.trim()) e.title = 'Required'
    if (!form.due_date) e.due_date = 'Required'
    setErrors(e); return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      await onAdd(form)
      showToast(`"${form.title}" added`, 'success')
      setForm({ title:'', subject:SUBJECTS[0], due_date:'', priority:'Medium', description:'' })
      setShowForm(false)
    } catch(err) { showToast(err.message,'error') }
    setSaving(false)
  }

  const handleDelete = async (a) => {
    if (!confirm(`Delete "${a.title}"?`)) return
    try { await onDelete(a.id); showToast('Assignment deleted','error') }
    catch(err) { showToast(err.message,'error') }
  }

  const filtered = assignments.filter(a => {
    const matchSearch = a.title.toLowerCase().includes(search.toLowerCase()) || a.subject.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'All' || a.subject === filter
    return matchSearch && matchFilter
  })

  return (
    <div className="page">
      <div className="page-header">
        <div><h1 className="page-title">Assignments</h1><p className="page-sub">{assignments.length} total</p></div>
        <button className="btn-primary" onClick={()=>setShowForm(true)}>+ New</button>
      </div>

      <div className="card">
        <div className="card-toolbar">
          <input className="search-input" placeholder="Search title or subject..." value={search} onChange={e=>setSearch(e.target.value)} />
          <select className="filter-select" value={filter} onChange={e=>setFilter(e.target.value)}>
            <option value="All">All</option>
            {SUBJECTS.map(s=><option key={s}>{s}</option>)}
          </select>
          <span className="result-count">{filtered.length}</span>
        </div>

        {loading ? (
          <div className="loading-state">Loading...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">📋</div>
            <h3>No assignments yet</h3>
            <p>Tap "+ New" to get started.</p>
          </div>
        ) : (<>
          {/* Desktop table */}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr><th>#</th><th>Title</th><th>Subject</th><th>Priority</th><th>Due Date</th><th>Submissions</th><th></th></tr>
              </thead>
              <tbody>
                {filtered.map((a,i) => {
                  const di = daysInfo(a.due_date)
                  const pc = PCFG[a.priority] || PCFG.Medium
                  const subCount = (a.submissions||[]).length
                  return (
                    <tr key={a.id} className="table-row">
                      <td className="td-idx">{i+1}</td>
                      <td>
                        <div className="fw-600 c-white">{a.title}</div>
                        {a.description && <div className="c-muted fs-12 mt-2">{a.description.slice(0,60)}{a.description.length>60?'…':''}</div>}
                      </td>
                      <td><span className="dept-chip">{a.subject}</span></td>
                      <td><span className="priority-chip" style={{color:pc.color,background:pc.bg}}>{a.priority}</span></td>
                      <td>
                        <div className="c-muted fs-13">{fmtDate(a.due_date)}</div>
                        <span className="date-badge" style={{color:di.color,background:di.color+'18'}}>{di.label}</span>
                      </td>
                      <td><span className="sub-count">{subCount}</span></td>
                      <td><button className="btn-delete" onClick={()=>handleDelete(a)}>🗑</button></td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="mobile-card-list">
            {filtered.map(a => {
              const di = daysInfo(a.due_date)
              const pc = PCFG[a.priority] || PCFG.Medium
              const subCount = (a.submissions||[]).length
              return (
                <div key={a.id} className="mobile-card">
                  <div className="mobile-card-header">
                    <div className="mobile-card-title">{a.title}</div>
                    <button className="btn-delete" onClick={()=>handleDelete(a)}>🗑</button>
                  </div>
                  {a.description && <div style={{fontSize:'12px',color:'#6b7280'}}>{a.description.slice(0,80)}{a.description.length>80?'…':''}</div>}
                  <div className="mobile-card-meta">
                    <span className="dept-chip">{a.subject}</span>
                    <span className="priority-chip" style={{color:pc.color,background:pc.bg}}>{a.priority}</span>
                    <span className="date-badge" style={{color:di.color,background:di.color+'18'}}>{di.label}</span>
                  </div>
                  <div className="mobile-card-row">
                    <span style={{fontSize:'12px',color:'#4b5563'}}>📅 {fmtDate(a.due_date)}</span>
                    <span className="sub-count">{subCount} submissions</span>
                  </div>
                </div>
              )
            })}
          </div>
        </>)}
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={e=>e.target===e.currentTarget&&setShowForm(false)}>
          <div className="modal modal-lg">
            <div className="modal-header">
              <div className="modal-title-row">
                <div className="modal-icon-box">📋</div>
                <div><h2 className="modal-title">New Assignment</h2><p className="modal-sub">Create assignment for students</p></div>
              </div>
              <button className="modal-close" onClick={()=>setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="field">
                <label>Title <span className="req">*</span></label>
                <input placeholder="e.g. Data Structures Lab Report" value={form.title} onChange={e=>set('title',e.target.value)} className={errors.title?'input-err':''} autoFocus />
                {errors.title && <span className="ferr">{errors.title}</span>}
              </div>
              <div className="field-row-2">
                <div className="field">
                  <label>Subject</label>
                  <select value={form.subject} onChange={e=>set('subject',e.target.value)}>
                    {SUBJECTS.map(s=><option key={s}>{s}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Priority</label>
                  <select value={form.priority} onChange={e=>set('priority',e.target.value)}>
                    {PRIORITIES.map(p=><option key={p}>{p}</option>)}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Due Date <span className="req">*</span></label>
                <input type="date" value={form.due_date} onChange={e=>set('due_date',e.target.value)} className={errors.due_date?'input-err':''} />
                {errors.due_date && <span className="ferr">{errors.due_date}</span>}
              </div>
              <div className="field">
                <label>Description <span className="c-muted">(optional)</span></label>
                <textarea placeholder="Assignment instructions or notes..." value={form.description} onChange={e=>set('description',e.target.value)} rows={3} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={()=>setShowForm(false)}>Cancel</button>
              <button className="btn-submit" onClick={handleSubmit} disabled={saving}>{saving?'Creating...':'Create Assignment'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
