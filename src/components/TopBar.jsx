export default function TopBar({ onNotifToggle, onGlobalSearch }) {
  return (
    <header className="topbar">
      <a className="topbar-logo" href="#">
        <div className="logo-icon">
          <svg viewBox="0 0 24 24">
            <path d="M12 2C8 2 4 6 4 11c0 3 1.5 5.5 3.5 7.5L12 22l4.5-3.5C18.5 16.5 20 14 20 11c0-5-4-9-8-9z" />
            <path d="M12 7v8M9 11h6" />
          </svg>
        </div>
        <div>
          <div className="logo-text">Ready<span>Refresh</span></div>
        </div>
      </a>
      <span className="topbar-badge">Business Hub</span>
      <div className="topbar-spacer" />
      <div className="topbar-search">
        <svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
        <input
          type="text"
          placeholder="Search locations, invoices…"
          onChange={e => onGlobalSearch(e.target.value)}
        />
      </div>
      <div className="topbar-actions">
        <button className="notif-btn" onClick={onNotifToggle}>
          <svg viewBox="0 0 24 24" fill="none"><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" /></svg>
          <span className="notif-dot" />
        </button>
        <div className="user-pill">
          <div className="user-avatar">JM</div>
          <div>
            <div className="user-name">Jordan Mills</div>
            <div className="user-role">Account Owner</div>
          </div>
        </div>
      </div>
    </header>
  )
}
