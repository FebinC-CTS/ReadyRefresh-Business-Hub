export default function ScheduleModal({ open, onClose }) {
  return (
    <div className={`modal-overlay${open ? ' open' : ''}`} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <span className="modal-title">Bulk Schedule Change</span>
          <button className="modal-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Apply to</label>
            <select className="form-select">
              <option>All Locations (12)</option>
              <option>Selected Region</option>
              <option>Select Locations…</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Change Type</label>
            <select className="form-select">
              <option>Skip a delivery date</option>
              <option>Change frequency</option>
              <option>Add holiday blackout</option>
              <option>Reschedule upcoming delivery</option>
            </select>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">Start Date</label>
              <input type="date" className="form-input" />
            </div>
            <div className="form-group">
              <label className="form-label">End Date</label>
              <input type="date" className="form-input" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Reason / Note (optional)</label>
            <input type="text" className="form-input" placeholder="e.g. Holiday closure – July 4th week" />
          </div>
          <div style={{ background: 'var(--blue-light)', border: '1px solid #b3d4f5', borderRadius: '8px', padding: '12px', fontSize: '13px', color: 'var(--blue-dark)' }}>
            <strong>⚠ This will affect 12 locations</strong> and send notifications to all assigned managers.
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={onClose}>Apply Changes</button>
        </div>
      </div>
    </div>
  )
}
