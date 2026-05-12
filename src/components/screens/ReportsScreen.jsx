import { useState } from 'react'
import { Chart as ChartJS, CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler } from 'chart.js'
import { Bar, Line } from 'react-chartjs-2'
import AiPanel from '../AiPanel'

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Tooltip, Legend, Filler)

const locationChartData = {
  labels: ['NYC','Chicago','SF','Seattle','Austin','Dallas','Boston'],
  datasets: [{ label: 'Gallons', data: [23040,14400,12960,11520,8640,5760,4320], backgroundColor: '#0066CC', borderRadius: 6 }],
}
const locationChartOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false } },
  scales: {
    y: { grid: { color: 'rgba(0,0,0,.04)' }, ticks: { callback: v => v/1000+'k gal', font: { size: 10 }, color: '#94A3B8' } },
    x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#94A3B8' } },
  },
}

const yoyData = {
  labels: ['Jan','Feb','Mar','Apr','May','Jun'],
  datasets: [
    { label: '2025', data: [13200,13700,13980,14100,13990,14832], borderColor: '#0066CC', backgroundColor: 'rgba(0,102,204,.06)', borderWidth: 2.5, pointRadius: 4, fill: true, tension: 0.35 },
    { label: '2024', data: [11800,12100,12350,12700,12900,13200], borderColor: '#CBD5E1', backgroundColor: 'transparent', borderWidth: 2, borderDash: [5,4], pointRadius: 3, fill: false, tension: 0.35 },
  ],
}
const yoyOpts = {
  responsive: true, maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { mode: 'index' } },
  scales: {
    y: { grid: { color: 'rgba(0,0,0,.04)' }, ticks: { callback: v => '$'+v.toLocaleString(), font: { size: 10 }, color: '#94A3B8' } },
    x: { grid: { display: false }, ticks: { font: { size: 10 }, color: '#94A3B8' } },
  },
}

const TOP_CONSUMERS = [
  { name: 'NYC Midtown HQ', gallons: '23,040 gal', pct: 100 },
  { name: 'Chicago Loop Office', gallons: '14,400 gal', pct: 62 },
  { name: 'San Francisco Office', gallons: '12,960 gal', pct: 56 },
  { name: 'Seattle Campus', gallons: '11,520 gal', pct: 50 },
  { name: 'Austin Tech Campus', gallons: '8,640 gal', pct: 37 },
]

export default function ReportsScreen() {
  const [chartType, setChartType] = useState('Bar')

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Reports & Insights</div>
          <div className="page-sub">Analytics across all your locations · AI-powered analysis</div>
        </div>
        <div className="header-actions">
          <select className="filter-select">
            <option>All Locations</option>
            <option>Chicago Loop</option>
            <option>NYC Midtown HQ</option>
            <option>Seattle Campus</option>
            <option>Austin Tech Campus</option>
            <option>San Francisco Office</option>
          </select>
          <select className="filter-select">
            <option>Last 6 Months</option>
            <option>This Year</option>
            <option>Last Year</option>
          </select>
        </div>
      </div>

      <div className="kpi-row">
        <div className="kpi-card">
          <div className="kpi-label">Total Gallons YTD</div>
          <div className="kpi-val">487,200</div>
          <div className="kpi-change up">↑ 14% vs prior year</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Cost per Employee</div>
          <div className="kpi-val">$4.82 <span style={{ fontSize: '14px', fontWeight: 400, color: 'var(--gray-400)' }}>/ mo</span></div>
          <div className="kpi-change down">↑ $0.31 vs last year</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">YTD Spend</div>
          <div className="kpi-val">$86,244</div>
          <div className="kpi-change up">On track vs $94k budget</div>
        </div>
      </div>

      <AiPanel />

      <div className="row2">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Gallons Delivered by Location</span>
            <div className="report-tabs" style={{ margin: 0 }}>
              {['Bar','Line'].map(t => (
                <button key={t} className={`report-tab${chartType === t ? ' active' : ''}`} onClick={() => setChartType(t)}>{t}</button>
              ))}
            </div>
          </div>
          <div className="card-body">
            <div style={{ position: 'relative', height: '240px' }}>
              {chartType === 'Bar'
                ? <Bar data={locationChartData} options={locationChartOpts} />
                : <Line data={locationChartData} options={locationChartOpts} />
              }
            </div>
          </div>
        </div>
        <div className="card">
          <div className="card-header"><span className="card-title">Year-over-Year Spend</span></div>
          <div className="card-body">
            <div style={{ position: 'relative', height: '240px' }}>
              <Line data={yoyData} options={yoyOpts} />
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header"><span className="card-title">Top Consuming Locations</span></div>
        <div className="card-body">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {TOP_CONSUMERS.map(({ name, gallons, pct }) => (
              <div key={name}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '13px', marginBottom: '6px' }}>
                  <span style={{ fontWeight: 500 }}>{name}</span>
                  <span style={{ color: 'var(--gray-400)' }}>{gallons}</span>
                </div>
                <div className="progress-bar">
                  <div className="progress-fill" style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
