import { useState } from 'react'

const DEPTS = ['Computer Science','Mathematics','Electronics','Physics','Chemistry','Mechanical','Civil','Other']
const YEARS = ['1st Year','2nd Year','3rd Year','4th Year']

export default function Students({ students, loading, onAdd, onDelete, showToast }) {
  const [showForm, setShowForm] = useState(false)
  const [search, setSearch] = useState('')
  const [form, setForm] = useState({ name:'', roll_number:'', email:'', department: DEPTS[0], year: YEARS[0], phone:'' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)

  const set = (k,v) => { setForm(f=>({...f,[k]:v})); setErrors(e=>({...e,[k]:''})) }

  const validate = () => {
    const e = {}
    if (!form.name.trim()) e.name = 'Required'
    if (!form.roll_number.trim()) e.roll_number = 'Required'
    if (!form.email.trim()) e.email = 'Required'
    else if (!/\S+@\S+\.\S+/.test(form.email)) e.email = 'Invalid email'
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const handleSubmit = async () => {
    if (!validate()) return
    setSaving(true)
    try {
      await onAdd(form)
      showToast(`${form.name} added successfully`, 'success')
      setForm({ name:'', roll_number:'', email:'', department: DEPTS[0], year: YEARS[0], phone:'' })
      setShowForm(false)
    } catch(err) {
      showToast(err.message, 'error')
    }
    setSaving(false)
  }

  const handleDelete = async (s) => {
    if (!confirm(`Delete ${s.name}? This will also delete their submissions.`)) return
    try {
      await onDelete(s.id)
      showToast(`${s.name} deleted`, 'error')
    } catch(err) {
      showToast(err.message, 'error')
    }
  }

  const filtered = students.filter(s =>
    s.name.toLowerCase().includes(search.toLowerCase()) ||
    s.roll_number.toLowerCase().includes(search.toLowerCase()) ||
    s.department.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1 className="page-title">Students</h1>
          <p className="page-sub">{students.length} students enrolled</p>
        </div>
        <button className="btn-primary" onClick={() => setShowForm(true)}>+ Add</button>
      </div>

      <div className="card">
        <div className="card-toolbar">
          <input
            className="search-input"
            placeholder="Search name, roll no, dept..."
            value={search}
            onChange={e=>setSearch(e.target.value)}
          />
          <span className="result-count">{filtered.length}/{students.length}</span>
        </div>

        {loading ? (
          <div className="loading-state">Loading students...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">👥</div>
            <h3>No students found</h3>
            <p>{students.length === 0 ? 'Add your first student to get started.' : 'Try a different search.'}</p>
          </div>
        ) : (<>
          {/* Desktop table */}
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>#</th><th>Name</th><th>Roll No.</th><th>Department</th><th>Year</th><th>Email</th><th>Phone</th><th></th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <tr key={s.id} className="table-row">
                    <td className="td-idx">{i + 1}</td>
                    <td>
                      <div className="student-name-cell">
                        <div className="avatar">{s.name.charAt(0).toUpperCase()}</div>
                        <span className="fw-600">{s.name}</span>
                      </div>
                    </td>
                    <td><span className="mono-chip">{s.roll_number}</span></td>
                    <td><span className="dept-chip">{s.department}</span></td>
                    <td><span className="year-chip">{s.year}</span></td>
                    <td className="td-email">{s.email}</td>
                    <td className="c-muted">{s.phone || '—'}</td>
                    <td><button className="btn-delete" onClick={() => handleDelete(s)}>🗑</button></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile card list */}
          <div className="mobile-card-list">
            {filtered.map(s => (
              <div key={s.id} className="mobile-card">
                <div className="mobile-card-header">
                  <div className="student-name-cell">
                    <div className="avatar">{s.name.charAt(0).toUpperCase()}</div>
                    <div>
                      <div className="mobile-card-title">{s.name}</div>
                      <span className="mono-chip">{s.roll_number}</span>
                    </div>
                  </div>
                  <button className="btn-delete" onClick={() => handleDelete(s)}>🗑</button>
                </div>
                <div className="mobile-card-meta">
                  <span className="dept-chip">{s.department}</span>
                  <span className="year-chip">{s.year}</span>
                </div>
                <div style={{fontSize:'12px',color:'#6b7280'}}>{s.email}</div>
                {s.phone && <div style={{fontSize:'12px',color:'#4b5563'}}>📞 {s.phone}</div>}
              </div>
            ))}
          </div>
        </>)}
      </div>

      {showForm && (
        <div className="modal-backdrop" onClick={e => e.target===e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <div className="modal-header">
              <div className="modal-title-row">
                <div className="modal-icon-box">👤</div>
                <div><h2 className="modal-title">Add Student</h2><p className="modal-sub">Fill student details</p></div>
              </div>
              <button className="modal-close" onClick={() => setShowForm(false)}>✕</button>
            </div>
            <div className="modal-body">
              <div className="field-row-2">
                <div className="field">
                  <label>Full Name <span className="req">*</span></label>
                  <input placeholder="e.g. Priya Sharma" value={form.name} onChange={e=>set('name',e.target.value)} className={errors.name?'input-err':''} autoFocus />
                  {errors.name && <span className="ferr">{errors.name}</span>}
                </div>
                <div className="field">
                  <label>Roll Number <span className="req">*</span></label>
                  <input placeholder="e.g. CS2024001" value={form.roll_number} onChange={e=>set('roll_number',e.target.value)} className={errors.roll_number?'input-err':''} />
                  {errors.roll_number && <span className="ferr">{errors.roll_number}</span>}
                </div>
              </div>
              <div className="field">
                <label>Email Address <span className="req">*</span></label>
                <input type="email" placeholder="e.g. priya@college.edu" value={form.email} onChange={e=>set('email',e.target.value)} className={errors.email?'input-err':''} />
                {errors.email && <span className="ferr">{errors.email}</span>}
              </div>
              <div className="field-row-2">
                <div className="field">
                  <label>Department</label>
                  <select value={form.department} onChange={e=>set('department',e.target.value)}>
                    {DEPTS.map(d=><option key={d}>{d}</option>)}
                  </select>
                </div>
                <div className="field">
                  <label>Year</label>
                  <select value={form.year} onChange={e=>set('year',e.target.value)}>
                    {YEARS.map(y=><option key={y}>{y}</option>)}
                  </select>
                </div>
              </div>
              <div className="field">
                <label>Phone Number</label>
                <input type="tel" placeholder="e.g. 9876543210" value={form.phone} onChange={e=>set('phone',e.target.value)} />
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn-cancel" onClick={()=>setShowForm(false)}>Cancel</button>
              <button className="btn-submit" onClick={handleSubmit} disabled={saving}>{saving ? 'Adding...' : 'Add Student'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
