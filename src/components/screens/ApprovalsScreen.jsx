const PENDING = [
  {
    type: 'Order Increase',
    title: 'Austin Tech Campus – 2× volume increase',
    meta: 'Requested by: Lisa Park · Jun 14, 2025 · Est. additional $648/mo',
    note: '"Headcount has grown significantly. We need water delivery doubled from bi-weekly to weekly."',
    icon: <svg viewBox="0 0 24 24" fill="none"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  },
  {
    type: 'Frequency Upgrade',
    title: 'Dallas Branch – Monthly → Bi-weekly',
    meta: 'Requested by: Jason Wright · Jun 12, 2025 · Est. additional $480/mo',
    note: '"We frequently run out mid-month. Bi-weekly schedule would solve this."',
    icon: <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  },
]

const RESOLVED = [
  { title: 'Seattle Campus – Volume +25%', status: 'Approved', date: 'Jun 10 · by Jordan Mills' },
  { title: 'Chicago Loop – Skip July 4th', status: 'Approved', date: 'Jun 8 · by Jordan Mills' },
  { title: 'Miami Office – New location', status: 'Rejected', date: 'Jun 5 · by Jordan Mills' },
]

export default function ApprovalsScreen() {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Approval Workflow</div>
          <div className="page-sub">2 requests awaiting your review</div>
        </div>
      </div>

      <div className="row2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Pending Requests</span>
            <span className="badge badge-amber">2 pending</span>
          </div>
          <div className="card-body">
            {PENDING.map((item, i) => (
              <div className="approval-item" key={i}>
                <div className="approval-icon pending">{item.icon}</div>
                <div className="approval-body">
                  <div className="approval-type">{item.type}</div>
                  <div className="approval-title">{item.title}</div>
                  <div className="approval-meta">{item.meta}</div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)', marginTop: '6px', background: 'var(--gray-50)', borderRadius: '6px', padding: '8px' }}>
                    {item.note}
                  </div>
                  <div className="approval-actions">
                    <button className="btn btn-primary btn-sm">✓ Approve</button>
                    <button className="btn btn-danger btn-sm">✗ Reject</button>
                    <button className="btn btn-secondary btn-sm">More Info</button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="card-header"><span className="card-title">Recently Resolved</span></div>
            <div className="card-body" style={{ padding: 0 }}>
              {RESOLVED.map((r, i) => (
                <div key={i} style={{ padding: '12px 16px', borderBottom: i < RESOLVED.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <span style={{ fontSize: '13px', fontWeight: 500 }}>{r.title}</span>
                    <span className={`badge ${r.status === 'Approved' ? 'badge-green' : 'badge-red'}`}>{r.status}</span>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{r.date}</div>
                </div>
              ))}
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Approval Stats</span></div>
            <div className="card-body">
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                {[['94%','Approval rate','var(--green)'],['1.2d','Avg response time','var(--blue)'],['17','Resolved YTD','var(--gray-700)']].map(([val, label, color]) => (
                  <div key={label} style={{ flex: 1, textAlign: 'center' }}>
                    <div style={{ fontSize: '28px', fontWeight: 700, color }}>{val}</div>
                    <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
