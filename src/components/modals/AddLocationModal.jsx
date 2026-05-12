export default function AddLocationModal({ open, onClose }) {
  return (
    <div className={`modal-overlay${open ? ' open' : ''}`} onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-head">
          <span className="modal-title">Add New Location</span>
          <button className="modal-close" onClick={onClose}>
            <svg viewBox="0 0 24 24" fill="none"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
          </button>
        </div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Location Name</label>
            <input type="text" className="form-input" placeholder="e.g. Boston Innovation Hub" />
          </div>
          <div className="form-group">
            <label className="form-label">Street Address</label>
            <input type="text" className="form-input" placeholder="123 Main Street" />
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
            <div className="form-group">
              <label className="form-label">City</label>
              <input type="text" className="form-input" placeholder="City" />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input type="text" className="form-input" placeholder="State" />
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Delivery Frequency</label>
            <select className="form-select">
              <option>Weekly</option>
              <option>Bi-weekly</option>
              <option>3× per month</option>
              <option>Monthly</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Assign Manager (optional)</label>
            <input type="text" className="form-input" placeholder="Search team members…" />
          </div>
          <div className="form-group">
            <label className="form-label">Estimated Gallons / Month</label>
            <input type="number" className="form-input" placeholder="e.g. 1200" />
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={onClose}>Add Location</button>
        </div>
      </div>
    </div>
  )
}
