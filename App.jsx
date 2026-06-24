import { useState, useCallback } from 'react'
import Sidebar from './components/Sidebar'
import BottomNav from './components/BottomNav'
import Toast from './components/Toast'
import Dashboard from './pages/Dashboard'
import Students from './pages/Students'
import Assignments from './pages/Assignments'
import Submissions from './pages/Submissions'
import { useStudents } from './hooks/useStudents'
import { useAssignments } from './hooks/useAssignments'
import './App.css'

let toastId = 0

export default function App() {
  const [page, setPage] = useState('dashboard')
  const [toasts, setToasts] = useState([])

  const { students, loading: sLoad, addStudent, deleteStudent } = useStudents()
  const { assignments, loading: aLoad, addAssignment, deleteAssignment, refetch } = useAssignments()

  const showToast = useCallback((message, type = 'success') => {
    const id = ++toastId
    setToasts(p => [...p, { id, message, type }])
  }, [])

  const removeToast = useCallback((id) => {
    setToasts(p => p.filter(t => t.id !== id))
  }, [])

  const pages = {
    dashboard:   <Dashboard assignments={assignments} students={students} />,
    assignments: <Assignments assignments={assignments} loading={aLoad} onAdd={addAssignment} onDelete={deleteAssignment} showToast={showToast} />,
    students:    <Students students={students} loading={sLoad} onAdd={addStudent} onDelete={deleteStudent} showToast={showToast} />,
    submissions: <Submissions assignments={assignments} students={students} showToast={showToast} onRefresh={refetch} />,
  }

  const pageTitle = page.charAt(0).toUpperCase() + page.slice(1)

  return (
    <div className="app-shell">
      <Sidebar active={page} onChange={setPage} />
      <div className="app-main">
        <div className="app-topbar">
          <div className="topbar-breadcrumb">
            <span className="breadcrumb-root">AssignTrack</span>
            <span className="breadcrumb-sep">›</span>
            <span className="breadcrumb-active">{pageTitle}</span>
          </div>
          <div className="topbar-right">
            <div className="db-status">
              <span className="db-dot" />
              <span className="db-label">Supabase Connected</span>
            </div>
          </div>
        </div>
        <div className="app-content">
          {pages[page]}
        </div>
      </div>
      <BottomNav active={page} onChange={setPage} />
      <Toast toasts={toasts} remove={removeToast} />
    </div>
  )
}
