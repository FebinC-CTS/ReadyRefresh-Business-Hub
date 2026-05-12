import { useState, useEffect } from 'react'
import { LOCATIONS_TABLE, DASHBOARD_CONTEXT } from '../../data/dashboardData'
import { extractJSON } from '../../utils/extractJSON'

const AI_ENDPOINT  = '/api/ai'
const CACHE_KEY    = 'rr_location_suggestions'
const CACHE_TTL    = 60 * 60 * 1000   // 1 hour

const statusBadge = { Active: 'badge-green', Pending: 'badge-amber', Suspended: 'badge-red' }

const PRIORITY_STYLE = {
  High:   { bg: '#FEE2E2', text: '#DC2626' },
  Medium: { bg: '#FEF3C7', text: '#D97706' },
  Low:    { bg: '#DCFCE7', text: '#16A34A' },
}
const AREA_ICON = {
  Cost:       <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>,
  Schedule:   <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><rect x="3" y="4" width="18" height="18" rx="2" /><line x1="3" y1="10" x2="21" y2="10" /></svg>,
  Efficiency: <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>,
  Staffing:   <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /></svg>,
  Volume:     <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>,
}

// ── Cache helpers ─────────────────────────────────────────────────────────────
function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > CACHE_TTL) return null
    return data
  } catch { return null }
}
function writeCache(data) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() })) } catch { }
}

// ── Suggestion panel ──────────────────────────────────────────────────────────
function SuggestionPanel({ locName, suggestions, loading, error }) {
  if (loading) return (
    <td colSpan={8} style={{ padding: 0, border: 'none' }}>
      <div style={{ background: 'var(--blue-light)', borderTop: '2px solid var(--blue-light)', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
        <svg viewBox="0 0 24 24" fill="none" style={{ width: 16, height: 16, stroke: 'var(--blue)', strokeWidth: 2, strokeLinecap: 'round', flexShrink: 0, animation: 'spin 1s linear infinite' }}>
          <path d="M21 12a9 9 0 1 1-6.219-8.56" />
        </svg>
        <span style={{ fontSize: '13px', fontWeight: 600, color: 'var(--blue-dark)' }}>
          Loading recommendations for {locName}…
        </span>
        <span style={{ fontSize: '12px', color: 'var(--blue)', opacity: 0.7 }}>
          Claude is analysing delivery data
        </span>
      </div>
    </td>
  )

  if (error) return (
    <td colSpan={8} style={{ padding: 0, border: 'none' }}>
      <div style={{ background: '#FEF2F2', borderTop: '1px solid #FECACA', padding: '12px 20px', fontSize: '12px', color: '#DC2626' }}>
        {error}
      </div>
    </td>
  )

  const items = suggestions || []
  return (
    <td colSpan={8} style={{ padding: 0, border: 'none' }}>
      <div style={{ background: 'var(--gray-50)', borderTop: '2px solid var(--blue-light)', padding: '16px 20px' }}>
        <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gray-500)', textTransform: 'uppercase', letterSpacing: '.5px', marginBottom: '12px' }}>
          AI Recommendations — {locName}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '10px' }}>
          {items.map((item, i) => {
            const p = PRIORITY_STYLE[item.priority] || PRIORITY_STYLE.Low
            const icon = AREA_ICON[item.area] || AREA_ICON.Efficiency
            return (
              <div key={i} style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: '10px', padding: '12px 14px', borderLeft: `3px solid ${p.text}` }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '6px' }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 600, color: 'var(--gray-500)', background: 'var(--gray-100)', padding: '2px 7px', borderRadius: '10px' }}>
                    <span style={{ color: 'var(--gray-400)' }}>{icon}</span>{item.area}
                  </span>
                  <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '10px', background: p.bg, color: p.text, marginLeft: 'auto' }}>
                    {item.priority}
                  </span>
                </div>
                <div style={{ fontSize: '12.5px', fontWeight: 600, color: 'var(--gray-800)', marginBottom: '4px' }}>{item.issue}</div>
                <div style={{ fontSize: '11.5px', color: 'var(--gray-500)', lineHeight: 1.5 }}>{item.action}</div>
              </div>
            )
          })}
        </div>
      </div>
    </td>
  )
}

// ── Prompt ────────────────────────────────────────────────────────────────────
function buildPrompt() {
  const locs = DASHBOARD_CONTEXT.locations.map(l => ({
    name: l.name, spend: l.spend, gallons: l.gallons,
    employees: l.employees, costPerEmp: l.costPerEmp,
    freq: l.freq, trend: l.trend, note: l.note,
  }))

  return `You are a delivery operations analyst. For each location below, identify exactly 3 improvement areas.

DATA: ${JSON.stringify(locs)}

Return ONLY valid JSON (no markdown):
{"suggestions":{"<location name>":[{"area":"Cost|Schedule|Efficiency|Staffing|Volume","priority":"High|Medium|Low","issue":"one-line problem statement","action":"one concrete recommendation"}]}}

Rules: exactly 3 items per location, use only the area values listed, base everything on the provided data.`
}

// ── Main component ────────────────────────────────────────────────────────────
export default function LocationsScreen({ onShowAddLocation, initialSearch = '' }) {
  const [search, setSearch]       = useState(initialSearch)
  const [region, setRegion]       = useState('')
  const [status, setStatus]       = useState('')
  const [expandedLoc, setExpanded] = useState(null)
  const [suggestions, setSuggestions] = useState(() => readCache() || null)
  const [aiLoading, setAiLoading]  = useState(false)
  const [aiError, setAiError]      = useState(null)

  useEffect(() => {
    if (suggestions) return   // already have cached data
    fetchAllSuggestions()
  }, [])

  const fetchAllSuggestions = async () => {
    setAiLoading(true)
    setAiError(null)
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 60000)
    try {
      const resp = await fetch(AI_ENDPOINT, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-5',
          max_tokens: 2500,
          messages: [{ role: 'user', content: buildPrompt() }],
        }),
      })
      clearTimeout(timer)
      if (!resp.ok) {
        const e = await resp.json().catch(() => ({}))
        throw new Error(e?.error?.message || `HTTP ${resp.status}`)
      }
      const result = await resp.json()
      const parsed = extractJSON(result.content?.[0]?.text || '')
      writeCache(parsed.suggestions)
      setSuggestions(parsed.suggestions)
    } catch (err) {
      clearTimeout(timer)
      setAiError(err.name === 'AbortError' ? 'AI request timed out.' : err.message)
    } finally {
      setAiLoading(false)
    }
  }

  const toggleExpand = (name) => setExpanded(prev => prev === name ? null : name)

  const filtered = LOCATIONS_TABLE.filter(loc => {
    const text = `${loc.name} ${loc.address} ${loc.manager}`.toLowerCase()
    return (
      (!search || text.includes(search.toLowerCase())) &&
      (!region || loc.region === region) &&
      (!status || loc.status === status)
    )
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Locations</div>
          <div className="page-sub">Manage all your delivery sites</div>
        </div>
        <div className="header-actions">
          {aiError && (
            <button className="btn btn-secondary btn-sm" onClick={fetchAllSuggestions}>↺ Retry Recommendations</button>
          )}
          <button className="btn btn-primary" onClick={onShowAddLocation}>
            <svg viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="16" /><line x1="8" y1="12" x2="16" y2="12" /></svg>
            Add Location
          </button>
        </div>
      </div>

      <div className="filter-bar">
        <div className="search-box" style={{ maxWidth: '280px' }}>
          <svg viewBox="0 0 24 24" fill="none"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" /></svg>
          <input
            type="text"
            placeholder="Search locations…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select className="filter-select" value={region} onChange={e => setRegion(e.target.value)}>
          <option value="">All Regions</option>
          <option>Midwest</option><option>Northeast</option><option>South</option><option>West</option>
        </select>
        <select className="filter-select" value={status} onChange={e => setStatus(e.target.value)}>
          <option value="">All Status</option>
          <option>Active</option><option>Suspended</option><option>Pending</option>
        </select>
        <div style={{ marginLeft: 'auto', fontSize: '12px', color: 'var(--gray-400)' }}>
          {filtered.length} location{filtered.length !== 1 ? 's' : ''}
          {aiLoading && <span style={{ marginLeft: 8, color: 'var(--blue)' }}>· Loading AI tips…</span>}
          {suggestions && !aiLoading && <span style={{ marginLeft: 8, color: 'var(--green)' }}>· AI tips ready</span>}
        </div>
      </div>

      <div className="card" style={{ overflow: 'hidden' }}>
        <table>
          <thead>
            <tr>
              <th>Location</th><th>Region</th><th>Manager</th>
              <th>Frequency</th><th>Usage / Mo</th><th>Status</th>
              <th>Recommendations</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((loc, i) => {
              const isOpen = expandedLoc === loc.name
              const locSuggestions = suggestions?.[loc.name]
              return (
                <>
                  <tr key={loc.name} style={{ background: isOpen ? 'var(--blue-light)' : undefined }}>
                    <td>
                      <div><strong>{loc.name}</strong></div>
                      <div style={{ fontSize: '12px', color: 'var(--gray-400)' }}>{loc.address}</div>
                    </td>
                    <td>{loc.region}</td>
                    <td>{loc.manager}</td>
                    <td>{loc.freq}</td>
                    <td>{loc.gallons}</td>
                    <td>
                      <span className={`badge ${statusBadge[loc.status]}`}>
                        <span className="badge-dot" />{loc.status}
                      </span>
                    </td>
                    <td>
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => toggleExpand(loc.name)}
                        disabled={aiLoading && !locSuggestions}
                        style={isOpen ? { background: 'var(--blue)', color: 'white', borderColor: 'var(--blue)' } : {}}
                      >
                        {aiLoading && !locSuggestions ? (
                          <>
                            <svg viewBox="0 0 24 24" fill="none" style={{ width: 12, height: 12, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round', animation: 'spin 1s linear infinite' }}>
                              <path d="M21 12a9 9 0 1 1-6.219-8.56" />
                            </svg>
                            Loading…
                          </>
                        ) : (
                          <>
                            <svg viewBox="0 0 24 24" fill="none" style={{ width: 12, height: 12, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}>
                              <path d="M12 2a8 8 0 0 1 8 8c0 3-1.5 5.5-4 7l-4 3-4-3C5.5 15.5 4 13 4 10a8 8 0 0 1 8-8z" />
                              <circle cx="12" cy="10" r="2.5" />
                            </svg>
                            {isOpen ? 'Hide' : 'Recommendations'}
                          </>
                        )}
                      </button>
                    </td>
                    <td>
                      <div className="actions-cell">
                        {loc.status === 'Suspended' ? (
                          <button className="btn btn-primary btn-sm">Reactivate</button>
                        ) : (
                          <>
                            <button className="btn btn-secondary btn-sm">Edit</button>
                            <button className="btn btn-secondary btn-sm">Suspend</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>

                  {isOpen && (
                    <tr key={`${loc.name}-suggestions`}>
                      <SuggestionPanel
                        locName={loc.name}
                        suggestions={locSuggestions}
                        loading={aiLoading && !locSuggestions}
                        error={aiError && !locSuggestions ? aiError : null}
                      />
                    </tr>
                  )}
                </>
              )
            })}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '36px', color: 'var(--gray-400)', fontSize: '13px' }}>
            No locations match your filters.
          </div>
        )}
      </div>
    </div>
  )
}
