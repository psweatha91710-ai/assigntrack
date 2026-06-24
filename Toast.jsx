import { useEffect } from 'react'
export default function Toast({ toasts, remove }) {
  return (
    <div className="toast-stack">
      {toasts.map(t => <ToastItem key={t.id} toast={t} onClose={() => remove(t.id)} />)}
    </div>
  )
}
function ToastItem({ toast, onClose }) {
  useEffect(() => { const tm = setTimeout(onClose, 3500); return () => clearTimeout(tm) }, [onClose])
  const cfg = {
    success: { icon: '✓', cls: 'toast-success' },
    error:   { icon: '✕', cls: 'toast-error' },
    info:    { icon: 'ℹ', cls: 'toast-info' },
  }[toast.type] || { icon: 'ℹ', cls: 'toast-info' }
  return (
    <div className={`toast-item ${cfg.cls}`}>
      <span className="toast-icon">{cfg.icon}</span>
      <span>{toast.message}</span>
      <button className="toast-close" onClick={onClose}>✕</button>
    </div>
  )
}
