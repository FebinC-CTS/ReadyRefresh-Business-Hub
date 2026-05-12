import { useState, useMemo } from 'react'
import { CALENDAR_DELIVERIES } from '../../data/dashboardData'

const FREQ_DATA = [
  { name: 'Chicago Loop Office', freq: 'Weekly', next: 'Jun 17', last: 'Jun 10' },
  { name: 'NYC Midtown HQ', freq: '3× / Month', next: 'Jun 20', last: 'Jun 13' },
  { name: 'Austin Tech Campus', freq: 'Bi-weekly', next: 'Jun 19', last: 'Jun 5' },
  { name: 'Seattle Campus', freq: 'Weekly', next: 'Jun 22', last: 'Jun 15' },
]

function CalendarGrid() {
  const cells = useMemo(() => {
    const result = []
    for (let i = 0; i < 0; i++) result.push({ empty: true, day: null })
    for (let d = 1; d <= 30; d++) {
      const del = CALENDAR_DELIVERIES[d]
      result.push({ day: d, isToday: d === 16, delivery: del })
    }
    return result
  }, [])

  return (
    <>
      <div className="cal-header">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(d => (
          <div className="cal-day-label" key={d}>{d}</div>
        ))}
      </div>
      <div className="cal-grid">
        {cells.map((cell, i) => {
          if (cell.empty) return <div key={i} className="cal-cell empty" />
          const { day, isToday, delivery } = cell
          let cls = 'cal-cell'
          if (isToday) cls += ' today'
          if (delivery && delivery !== 'holiday') cls += ' has-delivery'
          return (
            <div key={i} className={cls}>
              <div className="cal-num">{day}</div>
              {delivery === 'holiday' ? (
                <span className="cal-holiday-pill">🚫 Holiday Skip</span>
              ) : delivery ? (
                delivery.slice(0, 2).map(loc => (
                  <span className="cal-delivery-pill" key={loc}>{loc}</span>
                ))
              ) : null}
            </div>
          )
        })}
      </div>
    </>
  )
}

export default function SchedulingScreen({ onShowModal }) {
  const [activeView, setActiveView] = useState('Calendar')

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Delivery Schedule</div>
          <div className="page-sub">June 2025 – manage all delivery appointments</div>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary" onClick={() => onShowModal('schedule')}>
            <svg viewBox="0 0 24 24" fill="none"><path d="M17 3a2.828 2.828 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5L17 3z" /></svg>
            Bulk Edit
          </button>
          <button className="btn btn-primary" onClick={() => onShowModal('schedule')}>+ New Delivery</button>
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div className="view-toggle">
          {['Calendar', 'List'].map(v => (
            <button key={v} className={`view-tab${activeView === v ? ' active' : ''}`} onClick={() => setActiveView(v)}>{v}</button>
          ))}
        </div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <div style={{ display: 'flex', gap: '8px', fontSize: '12px', alignItems: 'center' }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--blue)', display: 'inline-block' }} />Delivery
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
              <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: 'var(--amber)', display: 'inline-block' }} />Holiday Skip
            </span>
          </div>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button className="btn btn-secondary btn-sm">← Prev</button>
            <button className="btn btn-secondary btn-sm" style={{ background: 'var(--blue-light)', color: 'var(--blue)', borderColor: 'transparent' }}>Today</button>
            <button className="btn btn-secondary btn-sm">Next →</button>
          </div>
        </div>
      </div>

      <CalendarGrid />

      <div style={{ marginTop: '20px' }} className="card">
        <div className="card-header"><span className="card-title">Location Delivery Frequencies</span></div>
        <div className="card-body" style={{ padding: 0 }}>
          <table>
            <thead>
              <tr><th>Location</th><th>Current Frequency</th><th>Next Delivery</th><th>Last Delivery</th><th></th></tr>
            </thead>
            <tbody>
              {FREQ_DATA.map((row, i) => (
                <tr key={i}>
                  <td><strong>{row.name}</strong></td>
                  <td><span className={`badge ${i === 2 ? 'badge-gray' : 'badge-blue'}`}>{row.freq}</span></td>
                  <td>{row.next}</td>
                  <td>{row.last}</td>
                  <td><button className="btn btn-secondary btn-sm">Modify</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
