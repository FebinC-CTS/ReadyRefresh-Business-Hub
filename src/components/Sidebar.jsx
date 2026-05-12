export default function Sidebar({ activeScreen, onNav }) {
  const NavItem = ({ screen, icon, label, badge, badgeClass }) => (
    <button
      className={`nav-item${activeScreen === screen ? ' active' : ''}`}
      onClick={() => onNav(screen)}
    >
      {icon}
      {label}
      {badge != null && <span className={`nav-badge${badgeClass ? ' ' + badgeClass : ''}`}>{badge}</span>}
    </button>
  )

  return (
    <nav className="sidebar">
      <div className="sidebar-section">
        <div className="sidebar-label">Main</div>
        <NavItem screen="overview" label="Overview" icon={
          <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" /><rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="7" height="7" rx="1" /></svg>
        } />
        <NavItem screen="locations" label="Locations" badge={12} badgeClass="blue" icon={
          <svg viewBox="0 0 24 24" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
        } />
        <NavItem screen="scheduling" label="Scheduling" icon={
          <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
        } />
        <NavItem screen="billing" label="Billing & Invoices" icon={
          <svg viewBox="0 0 24 24" fill="none"><rect x="2" y="5" width="20" height="14" rx="2" /><line x1="2" y1="10" x2="22" y2="10" /></svg>
        } />
        <NavItem screen="reports" label="Reports & Insights" icon={
          <svg viewBox="0 0 24 24" fill="none"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>
        } />
      </div>
      <div className="sidebar-section">
        <div className="sidebar-label">Workflow</div>
        <NavItem screen="approvals" label="Approvals" badge={2} icon={
          <svg viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
        } />
      </div>
      <div className="sidebar-section">
        <div className="sidebar-label">Account</div>
        <button className="nav-item">
          <svg viewBox="0 0 24 24" fill="none"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
          Team & Access
        </button>
        <button className="nav-item">
          <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
          Settings
        </button>
      </div>
    </nav>
  )
}
