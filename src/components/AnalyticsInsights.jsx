import { useState, useEffect } from 'react'
import { DASHBOARD_CONTEXT } from '../data/dashboardData'
import { extractJSON } from '../utils/extractJSON'

const AI_ENDPOINT = '/api/ai'
const CACHE_KEY = 'rr_analytics_cache'
const CACHE_TTL = 60 * 60 * 1000   // 1 hour

// Only send the fields Claude actually needs — keeps the prompt small and fast
function buildPrompt() {
  const slim = {
    annualBudget: DASHBOARD_CONTEXT.annualBudget,
    ytdSpend: DASHBOARD_CONTEXT.ytdSpend,
    monthlySpend: DASHBOARD_CONTEXT.monthlySpend,
    locations: DASHBOARD_CONTEXT.locations.map(l => ({
      name: l.name, region: l.region, gallons: l.gallons,
      spend: l.spend, freq: l.freq, employees: l.employees,
      costPerEmp: l.costPerEmp, trend: l.trend, note: l.note,
    })),
  }

  return `You are a data analyst for ReadyRefresh, a water delivery company with 12 locations.
Analyze this data and return ONLY a JSON object — no markdown, no extra text.

DATA: ${JSON.stringify(slim)}

JSON structure (fill in "..." fields):
{"insights":[{"type":"alert|warning|info|success","label":"...","value":"...","detail":"..."}],"efficiencyRankings":[{"name":"...","metric":"$X/emp","vsAvg":"+X%","status":"good|warn|bad","finding":"..."}],"recommendations":[{"priority":"High|Medium|Low","location":"...","action":"...","saving":"..."}]}

Rules: insights=4 items, efficiencyRankings=all 12 locations worst-first by costPerEmp, recommendations=4 items. Use only figures from the data.`
}

// ── Cache helpers ─────────────────────────────────────────────────────────────
function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY)
    if (!raw) return null
    const { data, ts } = JSON.parse(raw)
    if (Date.now() - ts > CACHE_TTL) return null
    return { data, ts }
  } catch { return null }
}

function writeCache(data) {
  try { localStorage.setItem(CACHE_KEY, JSON.stringify({ data, ts: Date.now() })) } catch { /* ignore */ }
}

// ── Skeleton loader ───────────────────────────────────────────────────────────
function Skeleton({ h = 16, w = '100%', radius = 6, mb = 0 }) {
  return (
    <div style={{
      height: h, width: w, borderRadius: radius,
      background: 'linear-gradient(90deg,var(--gray-100) 25%,var(--gray-200) 50%,var(--gray-100) 75%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.4s infinite',
      marginBottom: mb,
      flexShrink: 0,
    }} />
  )
}

function InsightCardSkeleton() {
  return (
    <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: '16px', borderTop: '3px solid var(--gray-200)' }}>
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', marginBottom: '12px' }}>
        <Skeleton h={28} w={28} radius={7} />
        <Skeleton h={10} w={80} />
      </div>
      <Skeleton h={22} w={100} mb={8} />
      <Skeleton h={10} w="100%" mb={4} />
      <Skeleton h={10} w="80%" />
    </div>
  )
}

// ── Color maps ────────────────────────────────────────────────────────────────
const TYPE_COLOR = {
  alert:   { bg: 'var(--red-light)',   text: 'var(--red)',   border: 'var(--red)' },
  warning: { bg: 'var(--amber-light)', text: 'var(--amber)', border: 'var(--amber)' },
  info:    { bg: 'var(--blue-light)',  text: 'var(--blue)',  border: 'var(--blue)' },
  success: { bg: 'var(--green-light)', text: 'var(--green)', border: 'var(--green)' },
}
const STATUS_COLOR = {
  good: { bg: 'var(--green-light)', text: 'var(--green)',  label: 'Efficient' },
  warn: { bg: 'var(--amber-light)', text: 'var(--amber)',  label: 'Review' },
  bad:  { bg: 'var(--red-light)',   text: 'var(--red)',    label: 'High Cost' },
}
const PRIORITY_COLOR = {
  High:   { bg: 'var(--red-light)',   text: 'var(--red)' },
  Medium: { bg: 'var(--amber-light)', text: 'var(--amber)' },
  Low:    { bg: 'var(--gray-100)',    text: 'var(--gray-500)' },
}

// ── Type icons ────────────────────────────────────────────────────────────────
const TYPE_ICON = {
  alert: (
    <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, strokeWidth: 2, strokeLinecap: 'round' }}>
      <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
    </svg>
  ),
  warning: (
    <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, strokeWidth: 2, strokeLinecap: 'round' }}>
      <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
      <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
    </svg>
  ),
  info: (
    <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, strokeWidth: 2, strokeLinecap: 'round' }}>
      <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" />
    </svg>
  ),
  success: (
    <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, strokeWidth: 2, strokeLinecap: 'round' }}>
      <polyline points="20 6 9 17 4 12" />
    </svg>
  ),
}


// ── Main component ────────────────────────────────────────────────────────────
export default function AnalyticsInsights() {
  const cached = readCache()
  const [aiData, setAiData]     = useState(cached?.data || null)
  const [loading, setLoading]   = useState(!cached)
  const [error, setError]       = useState(null)
  const [fromCache, setFromCache] = useState(!!cached)
  const [lastRun, setLastRun]   = useState(cached ? new Date(cached.ts) : null)

  const fetchInsights = async (force = false) => {
    if (!force) {
      const hit = readCache()
      if (hit) { setAiData(hit.data); setLastRun(new Date(hit.ts)); setFromCache(true); setLoading(false); return }
    }
    setLoading(true)
    setError(null)
    setFromCache(false)

    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 60000)

    try {
      const resp = await fetch(AI_ENDPOINT, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-5',
          max_tokens: 1200,
          messages: [{ role: 'user', content: buildPrompt() }],
        }),
      })
      clearTimeout(timer)

      if (!resp.ok) {
        const errBody = await resp.json().catch(() => ({}))
        const detail = errBody?.error?.message || errBody?.error?.type || JSON.stringify(errBody)
        throw new Error(`HTTP ${resp.status} — ${detail}`)
      }

      const result = await resp.json()
      const raw = result.content?.[0]?.text || ''
      const parsed = extractJSON(raw)
      writeCache(parsed)
      setAiData(parsed)
      setLastRun(new Date())
    } catch (err) {
      clearTimeout(timer)
      if (err.name === 'AbortError') {
        setError('Request timed out after 60s.')
      } else {
        setError(err.message)
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchInsights() }, [])

  // ── Loading state ─────────────────────────────────────────────────────────
  if (loading) return (
    <div style={{ marginBottom: '20px' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{ width: '4px', height: '20px', background: 'var(--blue)', borderRadius: '2px' }} />
        <Skeleton h={16} w={140} />
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginLeft: '8px' }}>
          <div style={{ width: '7px', height: '7px', borderRadius: '50%', background: 'var(--blue)', animation: 'pulse-dot 1.4s infinite' }} />
          <span style={{ fontSize: '12px', color: 'var(--gray-400)' }}>Claude is analyzing your data…</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {[0,1,2,3].map(i => <InsightCardSkeleton key={i} />)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '16px' }}>
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {[0,1,2,3,4,5].map(i => <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'center' }}><Skeleton h={12} w="40%" /><Skeleton h={12} w="15%" /><Skeleton h={12} w="15%" /><Skeleton h={12} w="15%" /></div>)}
        </div>
        <div className="card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          {[0,1,2,3].map(i => <div key={i}><Skeleton h={12} w="60%" mb={6} /><Skeleton h={10} w="100%" mb={4} /><Skeleton h={10} w="80%" /></div>)}
        </div>
      </div>
    </div>
  )

  // ── Error state ───────────────────────────────────────────────────────────
  if (error) return (
    <div style={{ marginBottom: '20px', background: 'var(--red-light)', border: '1px solid #fecaca', borderRadius: 'var(--radius-lg)', padding: '20px', display: 'flex', alignItems: 'flex-start', gap: '14px' }}>
      <div style={{ width: '32px', height: '32px', borderRadius: '8px', background: 'white', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <svg viewBox="0 0 24 24" fill="none" style={{ width: '16px', height: '16px', stroke: 'var(--red)', strokeWidth: 2, strokeLinecap: 'round' }}>
          <circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" />
        </svg>
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: '13px', fontWeight: 600, color: 'var(--red)', marginBottom: '4px' }}>AI analysis failed</div>
        <div style={{ fontSize: '12px', color: '#7f1d1d', marginBottom: '12px' }}>{error}</div>
        <button className="btn btn-secondary btn-sm" onClick={fetchInsights}>↺ Retry</button>
      </div>
    </div>
  )

  if (!aiData) return null

  const { insights = [], efficiencyRankings = [], recommendations = [] } = aiData

  // ── Rendered insights ─────────────────────────────────────────────────────
  return (
    <div style={{ marginBottom: '20px' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
        <div style={{ width: '4px', height: '20px', background: 'var(--blue)', borderRadius: '2px' }} />
        <span style={{ fontSize: '15px', fontWeight: 700, color: 'var(--gray-900)' }}>AI-Generated Insights</span>
        <span style={{ fontSize: '11px', color: 'var(--gray-400)' }}>
          Powered by Claude · {lastRun && `Updated ${lastRun.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`}
        </span>
        {fromCache && (
          <span style={{ fontSize: '10px', fontWeight: 700, background: 'var(--green-light)', color: 'var(--green)', padding: '2px 8px', borderRadius: '10px' }}>
            Cached
          </span>
        )}
        <button
          className="btn btn-secondary btn-sm"
          style={{ marginLeft: 'auto' }}
          onClick={() => fetchInsights(true)}
        >
          <svg viewBox="0 0 24 24" fill="none" style={{ width: 12, height: 12, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}>
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          Regenerate
        </button>
      </div>

      {/* Insight cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4,1fr)', gap: '12px', marginBottom: '20px' }}>
        {insights.map((card, i) => {
          const c = TYPE_COLOR[card.type] || TYPE_COLOR.info
          return (
            <div key={i} style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: '16px', boxShadow: 'var(--shadow-sm)', borderTop: `3px solid ${c.border}` }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <div style={{ width: '28px', height: '28px', borderRadius: '7px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, stroke: c.text }}>
                  {TYPE_ICON[card.type] || TYPE_ICON.info}
                </div>
                <span style={{ fontSize: '11px', fontWeight: 700, color: 'var(--gray-400)', textTransform: 'uppercase', letterSpacing: '.5px' }}>{card.label}</span>
              </div>
              <div style={{ fontSize: '18px', fontWeight: 700, color: 'var(--gray-900)', letterSpacing: '-.3px', marginBottom: '6px' }}>{card.value}</div>
              <div style={{ fontSize: '12px', color: 'var(--gray-500)', lineHeight: 1.5 }}>{card.detail}</div>
            </div>
          )
        })}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '3fr 2fr', gap: '16px' }}>

        {/* Efficiency table */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">Cost Efficiency by Location</span>
            <span style={{ fontSize: '11px', color: 'var(--gray-400)' }}>AI-ranked worst → best</span>
          </div>
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Location</th>
                  <th>$/Emp/Mo</th>
                  <th>vs Fleet Avg</th>
                  <th>Status</th>
                  <th>Finding</th>
                </tr>
              </thead>
              <tbody>
                {efficiencyRankings.map((row, i) => {
                  const sc = STATUS_COLOR[row.status] || STATUS_COLOR.warn
                  return (
                    <tr key={i}>
                      <td style={{ fontWeight: 500, fontSize: '13px', whiteSpace: 'nowrap' }}>{row.name}</td>
                      <td style={{ fontWeight: 600, fontSize: '13.5px' }}>{row.metric}</td>
                      <td>
                        <span style={{ fontSize: '12px', fontWeight: 600, padding: '2px 7px', borderRadius: '12px', background: sc.bg, color: sc.text }}>
                          {row.vsAvg}
                        </span>
                      </td>
                      <td>
                        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '11px', fontWeight: 600, color: sc.text }}>
                          <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: sc.text, display: 'inline-block' }} />
                          {sc.label}
                        </span>
                      </td>
                      <td style={{ fontSize: '12px', color: 'var(--gray-500)', maxWidth: '220px' }}>{row.finding}</td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recommendations */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">AI Recommendations</span>
            <span style={{ fontSize: '11px', background: 'var(--blue-light)', color: 'var(--blue-dark)', padding: '2px 8px', borderRadius: '12px', fontWeight: 600 }}>
              {recommendations.length} actions
            </span>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {recommendations.map((rec, i) => {
              const pc = PRIORITY_COLOR[rec.priority] || PRIORITY_COLOR.Low
              return (
                <div key={i} style={{ padding: '14px 16px', borderBottom: i < recommendations.length - 1 ? '1px solid var(--gray-100)' : 'none' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '5px', flexWrap: 'wrap' }}>
                    <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '10px', background: pc.bg, color: pc.text, whiteSpace: 'nowrap' }}>
                      {rec.priority}
                    </span>
                    <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--gray-700)' }}>{rec.location}</span>
                    <span style={{ marginLeft: 'auto', fontSize: '11px', fontWeight: 700, color: 'var(--green)', whiteSpace: 'nowrap' }}>{rec.saving}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: 'var(--gray-500)', lineHeight: 1.55 }}>{rec.action}</div>
                </div>
              )
            })}
          </div>
        </div>

      </div>
    </div>
  )
}
