import { useRef, useEffect } from 'react'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler } from 'chart.js'
import { Line } from 'react-chartjs-2'
import { UPCOMING_DELIVERIES } from '../../data/dashboardData'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Filler)

const statusBadge = {
  Scheduled: 'badge-blue',
  Confirmed: 'badge-green',
  Pending: 'badge-amber',
}

const usageData = {
  labels: ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],
  datasets: [{
    label: 'Gallons Delivered',
    data: [68400,71200,74800,76200,79600,84200,null,null,null,null,null,null],
    borderColor: '#0066CC',
    backgroundColor: 'rgba(0,102,204,.07)',
    borderWidth: 2.5,
    pointRadius: 4,
    pointBackgroundColor: '#0066CC',
    fill: true,
    tension: 0.35,
    spanGaps: false,
  }],
}

const usageOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: { display: false },
    tooltip: { mode: 'index', callbacks: { label: v => `${v.raw?.toLocaleString() || '—'} gal` } },
  },
  scales: {
    y: { grid: { color: 'rgba(0,0,0,.04)' }, ticks: { callback: v => v >= 1000 ? v/1000+'k' : v, font: { size: 11 }, color: '#94A3B8' } },
    x: { grid: { display: false }, ticks: { font: { size: 11 }, color: '#94A3B8' } },
  },
}

export default function OverviewScreen({ onShowModal, onNav }) {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Good morning, Jordan 👋</div>
          <div className="page-sub">Here's what's happening across your 12 locations today</div>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => onShowModal('schedule')}>
            <svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="16" y1="2" x2="16" y2="6" /></svg>
            Bulk Schedule
          </button>
          <button className="btn btn-primary" onClick={() => onShowModal('addLocation')}>
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
            Add Location
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon-wrap blue">
            <svg viewBox="0 0 24 24" fill="none"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" /></svg>
          </div>
          <div className="stat-label">Total Locations</div>
          <div className="stat-val">12</div>
          <div className="stat-sub"><span className="up">+2</span> added this quarter</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrap teal">
            <svg viewBox="0 0 24 24" fill="none"><path d="M12 2C8 2 4 6 4 11c0 3 1.5 5.5 3.5 7.5L12 22l4.5-3.5C18.5 16.5 20 14 20 11c0-5-4-9-8-9z" /></svg>
          </div>
          <div className="stat-label">Water Delivered (Mo)</div>
          <div className="stat-val">84,200 <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--gray-400)' }}>gal</span></div>
          <div className="stat-sub"><span className="up">↑ 12%</span> vs last month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrap green">
            <svg viewBox="0 0 24 24" fill="none"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>
          </div>
          <div className="stat-label">Monthly Spend</div>
          <div className="stat-val">$14,832</div>
          <div className="stat-sub"><span className="down">↓ 4%</span> vs last month</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon-wrap amber">
            <svg viewBox="0 0 24 24" fill="none"><rect x="1" y="3" width="15" height="13" rx="1" /><path d="M16 8h4l3 3v5h-7V8z" /><circle cx="5.5" cy="18.5" r="2.5" /><circle cx="18.5" cy="18.5" r="2.5" /></svg>
          </div>
          <div className="stat-label">Active Deliveries</div>
          <div className="stat-val">7 <span style={{ fontSize: '16px', fontWeight: 500, color: 'var(--gray-400)' }}>this week</span></div>
          <div className="stat-sub">Next: Chicago Loop <span style={{ color: 'var(--blue)' }}>tomorrow</span></div>
        </div>
      </div>

      <div className="row2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Monthly Usage Trend</span>
            <select style={{ border: '1px solid var(--gray-200)', borderRadius: '6px', padding: '4px 8px', fontSize: '12px', color: 'var(--gray-600)', background: 'white', fontFamily: 'inherit' }}>
              <option>All Locations</option>
              <option>Chicago Loop</option>
              <option>Austin Tech</option>
            </select>
          </div>
          <div className="card-body">
            <div style={{ position: 'relative', height: '220px' }}>
              <Line data={usageData} options={usageOptions} />
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header">
            <span className="card-title">Quick Actions</span>
          </div>
          <div className="card-body">
            <div className="qa-grid">
              <div className="qa-item" onClick={() => onShowModal('addLocation')}>
                <div className="qa-icon"><svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg></div>
                <span className="qa-label">Add New Location</span>
                <span className="qa-arrow"><svg viewBox="0 0 24 24" fill="none"><polyline points="9 18 15 12 9 6" /></svg></span>
              </div>
              <div className="qa-item" onClick={() => onShowModal('schedule')}>
                <div className="qa-icon"><svg viewBox="0 0 24 24" fill="none"><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg></div>
                <span className="qa-label">Bulk Schedule Change</span>
                <span className="qa-arrow"><svg viewBox="0 0 24 24" fill="none"><polyline points="9 18 15 12 9 6" /></svg></span>
              </div>
              <div className="qa-item" onClick={() => onNav('billing')}>
                <div className="qa-icon"><svg viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg></div>
                <span className="qa-label">Download Invoice</span>
                <span className="qa-arrow"><svg viewBox="0 0 24 24" fill="none"><polyline points="9 18 15 12 9 6" /></svg></span>
              </div>
              <div className="qa-item" onClick={() => onNav('approvals')}>
                <div className="qa-icon"><svg viewBox="0 0 24 24" fill="none"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg></div>
                <span className="qa-label">Review Approvals <span className="nav-badge" style={{ marginLeft: '4px' }}>2</span></span>
                <span className="qa-arrow"><svg viewBox="0 0 24 24" fill="none"><polyline points="9 18 15 12 9 6" /></svg></span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Upcoming Deliveries</span>
          <button className="btn btn-secondary btn-sm" onClick={() => onNav('scheduling')}>View Schedule</button>
        </div>
        <div className="card-body" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr><th>Location</th><th>Date</th><th>Gallons</th><th>Status</th><th>Action</th></tr>
            </thead>
            <tbody>
              {UPCOMING_DELIVERIES.map((d, i) => (
                <tr key={i}>
                  <td><strong>{d.location}</strong></td>
                  <td>{d.date}</td>
                  <td>{d.gallons}</td>
                  <td><span className={`badge ${statusBadge[d.status]}`}>{d.status}</span></td>
                  <td><button className="btn btn-secondary btn-sm">{d.status === 'Scheduled' ? 'Skip' : 'Edit'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
