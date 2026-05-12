import { useState, useEffect } from 'react'
import { DASHBOARD_CONTEXT } from '../data/dashboardData'
import { extractJSON } from '../utils/extractJSON'

const AI_ENDPOINT = '/api/ai'
const CACHE_KEY   = 'rr_suggestions_cache'
const CACHE_TTL   = 60 * 60 * 1000   // 1 hour

const QUESTIONS = [
  'Which locations are the most cost-inefficient and why?',
  'Are we on track to stay within the $94k annual budget?',
  'Which locations have unusual delivery patterns or anomalies?',
  'Where can we reduce delivery frequency to save money?',
  'Which pending approvals should be prioritised and why?',
  'What is the biggest risk to our operations right now?',
]

function buildPrompt() {
  const slim = {
    annualBudget: DASHBOARD_CONTEXT.annualBudget,
    ytdSpend: DASHBOARD_CONTEXT.ytdSpend,
    monthlySpend: DASHBOARD_CONTEXT.monthlySpend,
    locations: DASHBOARD_CONTEXT.locations.map(l => ({
      name: l.name, spend: l.spend, gallons: l.gallons,
      employees: l.employees, costPerEmp: l.costPerEmp,
      freq: l.freq, trend: l.trend, note: l.note,
    })),
    pendingApprovals: DASHBOARD_CONTEXT.pendingApprovals,
  }

  return `You are a data analyst for ReadyRefresh, a multi-location water delivery company.
Answer each of these 6 questions using only the data provided. Be specific — use real numbers.

DATA: ${JSON.stringify(slim)}

QUESTIONS:
${QUESTIONS.map((q, i) => `${i + 1}. ${q}`).join('\n')}

Return ONLY valid JSON (no markdown fences):
{"suggestions":[{"question":"...","answer":"2-3 sentence answer with specific data","priority":"High|Medium|Low","action":"one concrete next step"}]}`
}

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


const PRIORITY_STYLE = {
  High:   { bg: 'var(--red-light)',   text: 'var(--red)',   dot: 'var(--red)' },
  Medium: { bg: 'var(--amber-light)', text: 'var(--amber)', dot: 'var(--amber)' },
  Low:    { bg: 'var(--green-light)', text: 'var(--green)', dot: 'var(--green)' },
}

function SuggestionCard({ item, index }) {
  const [open, setOpen] = useState(index < 2)
  const p = PRIORITY_STYLE[item.priority] || PRIORITY_STYLE.Low

  return (
    <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', overflow: 'hidden', boxShadow: 'var(--shadow-sm)' }}>
      <button
        onClick={() => setOpen(v => !v)}
        style={{ width: '100%', display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', fontFamily: 'inherit' }}
      >
        <span style={{ width: '22px', height: '22px', borderRadius: '50%', background: 'var(--blue-light)', color: 'var(--blue)', fontSize: '11px', fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
          {index + 1}
        </span>
        <span style={{ flex: 1, fontSize: '13px', fontWeight: 600, color: 'var(--gray-800)' }}>{item.question}</span>
        <span style={{ fontSize: '10px', fontWeight: 700, padding: '2px 7px', borderRadius: '10px', background: p.bg, color: p.text, flexShrink: 0 }}>
          {item.priority}
        </span>
        <svg viewBox="0 0 24 24" fill="none" style={{ width: 14, height: 14, stroke: 'var(--gray-400)', strokeWidth: 2, strokeLinecap: 'round', flexShrink: 0, transform: open ? 'rotate(180deg)' : 'none', transition: 'transform .2s' }}>
          <polyline points="6 9 12 15 18 9" />
        </svg>
      </button>

      {open && (
        <div style={{ padding: '0 16px 14px', borderTop: '1px solid var(--gray-100)' }}>
          <p style={{ fontSize: '13px', color: 'var(--gray-600)', lineHeight: 1.6, margin: '12px 0 10px' }}>
            {item.answer}
          </p>
          {item.action && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '8px', background: 'var(--blue-light)', borderRadius: '8px', padding: '10px 12px' }}>
              <svg viewBox="0 0 24 24" fill="none" style={{ width: 13, height: 13, stroke: 'var(--blue)', strokeWidth: 2, strokeLinecap: 'round', marginTop: 2, flexShrink: 0 }}>
                <polyline points="9 18 15 12 9 6" />
              </svg>
              <span style={{ fontSize: '12px', fontWeight: 500, color: 'var(--blue-dark)' }}>{item.action}</span>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

function SkeletonCard() {
  return (
    <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-lg)', padding: '14px 16px', display: 'flex', gap: '10px', alignItems: 'center' }}>
      <div style={{ width: 22, height: 22, borderRadius: '50%', background: 'var(--gray-100)', flexShrink: 0 }} />
      <div style={{ flex: 1, height: 13, borderRadius: 4, background: 'linear-gradient(90deg,var(--gray-100) 25%,var(--gray-200) 50%,var(--gray-100) 75%)', backgroundSize: '200% 100%', animation: 'shimmer 1.4s infinite' }} />
      <div style={{ width: 50, height: 18, borderRadius: 10, background: 'var(--gray-100)', flexShrink: 0 }} />
    </div>
  )
}

export default function AiSuggestions() {
  const cached = readCache()
  const [suggestions, setSuggestions] = useState(cached?.data?.suggestions || null)
  const [loading, setLoading]         = useState(!cached)
  const [error, setError]             = useState(null)
  const [fromCache, setFromCache]     = useState(!!cached)
  const [lastRun, setLastRun]         = useState(cached ? new Date(cached.ts) : null)

  const fetchSuggestions = async (force = false) => {
    if (!force) {
      const hit = readCache()
      if (hit) { setSuggestions(hit.data.suggestions); setFromCache(true); setLastRun(new Date(hit.ts)); setLoading(false); return }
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
          max_tokens: 1400,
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
      writeCache(parsed)
      setSuggestions(parsed.suggestions)
      setLastRun(new Date())
    } catch (err) {
      clearTimeout(timer)
      setError(err.name === 'AbortError' ? 'Request timed out.' : err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { fetchSuggestions() }, [])

  return (
    <div style={{ padding: '20px' }}>
      <style>{`@keyframes shimmer{0%{background-position:200% 0}100%{background-position:-200% 0}}`}</style>

      {/* Sub-header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
        <div>
          <div style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--gray-800)' }}>AI-Answered Questions</div>
          <div style={{ fontSize: '11px', color: 'var(--gray-400)', marginTop: '2px' }}>
            {fromCache
              ? `Cached · ${lastRun?.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`
              : lastRun ? `Generated at ${lastRun.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}` : 'Analyzing your data…'}
          </div>
        </div>
        <button className="btn btn-secondary btn-sm" onClick={() => fetchSuggestions(true)} disabled={loading}>
          <svg viewBox="0 0 24 24" fill="none" style={{ width: 11, height: 11, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}>
            <polyline points="23 4 23 10 17 10" /><polyline points="1 20 1 14 7 14" />
            <path d="M3.51 9a9 9 0 0 1 14.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0 0 20.49 15" />
          </svg>
          Refresh
        </button>
      </div>

      {/* Error */}
      {error && (
        <div style={{ background: 'var(--red-light)', border: '1px solid #fecaca', borderRadius: '8px', padding: '12px 14px', fontSize: '13px', color: 'var(--red)', marginBottom: '14px' }}>
          {error} <button className="btn btn-secondary btn-sm" style={{ marginLeft: 8 }} onClick={() => fetchSuggestions(true)}>Retry</button>
        </div>
      )}

      {/* Loading skeletons */}
      {loading && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {QUESTIONS.map((_, i) => <SkeletonCard key={i} />)}
        </div>
      )}

      {/* Suggestion cards */}
      {!loading && suggestions && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
          {suggestions.map((item, i) => <SuggestionCard key={i} item={item} index={i} />)}
        </div>
      )}
    </div>
  )
}
