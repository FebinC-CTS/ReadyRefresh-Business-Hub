import { useState, useRef, useEffect } from 'react'
import { DASHBOARD_CONTEXT } from '../data/dashboardData'

const AI_ENDPOINT = '/api/ai'

function buildSystemPrompt() {
  return `You are Droplet, an expert AI Insights Agent embedded in the ReadyRefresh Business Hub dashboard. You are speaking directly to Jordan Mills, the Account Owner of Mills Enterprises LLC.

YOUR ROLE:
- Analyse delivery data, spending patterns, and operational efficiency across 12 locations
- Give specific, data-driven recommendations – not generic advice
- Be concise but complete. Use bullet points and structure when helpful
- Flag anomalies, risks, and savings opportunities proactively
- You can answer ANY question about the data, including follow-ups, comparisons, and hypotheticals

CURRENT DASHBOARD DATA (live):
${JSON.stringify(DASHBOARD_CONTEXT, null, 2)}

KEY METRICS TO KNOW:
- Annual budget: $94,000 | YTD spend: $86,244 | Remaining: $7,756
- At current run-rate of $14,832/mo the account will EXCEED budget by ~$81K by year-end
- Dallas Branch: cost/gallon = $2.40 vs fleet avg $1.71 (40% above – investigate over-ordering)
- NYC Midtown: usage up 22% MoM – may breach annual contract volume by June
- 2 pending approvals require Jordan's attention
- Fleet average cost/employee: $4.82/mo; Dallas is $28.80/mo – worst in fleet

RESPONSE STYLE:
- Address Jordan by name occasionally
- Lead with the direct answer, then supporting data
- Use dollar figures and percentages from the actual data
- When recommending actions, quantify the expected saving or impact
- Keep responses focused – 2-4 paragraphs maximum unless asked for a detailed breakdown
- Do NOT use markdown headers or asterisks for bold – this is a chat UI, use plain text
- You have full memory of this conversation so you can reference earlier messages`
}

const WELCOME = `Hi Jordan! I'm Droplet, your AI Insights Agent powered by Claude. I have full access to your delivery data across all 12 locations and can answer anything – budget forecasts, cost anomalies, schedule optimisations, year-over-year comparisons, or anything else you need.

I remember everything we discuss in this session, so feel free to ask follow-up questions. What would you like to explore first?`

export default function AiAgentPanel({ embedded = false }) {
  const [messages, setMessages] = useState([{ id: 0, role: 'agent', content: WELCOME }])
  const [chatHistory, setChatHistory] = useState([])
  const [inputValue, setInputValue] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const chatAreaRef = useRef(null)

  useEffect(() => {
    if (chatAreaRef.current) {
      chatAreaRef.current.scrollTop = chatAreaRef.current.scrollHeight
    }
  }, [messages])

  const handleReset = () => {
    setChatHistory([])
    setMessages([{ id: 0, role: 'agent', content: WELCOME }])
  }

  const sendMessage = async (question) => {
    const q = (question !== undefined ? question : inputValue).trim()
    if (!q || isLoading) return
    setInputValue('')

    const userMsgId = Date.now()
    setMessages(prev => [...prev, { id: userMsgId, role: 'user', content: q }])

    const newHistory = [...chatHistory, { role: 'user', content: q }]
    setChatHistory(newHistory)

    const agentMsgId = userMsgId + 1
    setMessages(prev => [...prev, { id: agentMsgId, role: 'agent', content: '', streaming: true }])
    setIsLoading(true)

    try {
      const resp = await fetch(AI_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model: 'claude-sonnet-4-5',
          max_tokens: 1024,
          system: buildSystemPrompt(),
          messages: newHistory,
          stream: true,
        }),
      })

      if (!resp.ok) {
        const err = await resp.json().catch(() => ({}))
        throw new Error(err?.error?.message || `HTTP ${resp.status}`)
      }

      const reader = resp.body.getReader()
      const decoder = new TextDecoder()
      let buffer = ''
      let fullText = ''

      while (true) {
        const { done, value } = await reader.read()
        if (done) break
        buffer += decoder.decode(value, { stream: true })
        const lines = buffer.split('\n')
        buffer = lines.pop() || ''
        for (const line of lines) {
          if (!line.startsWith('data: ')) continue
          const data = line.slice(6).trim()
          if (data === '[DONE]') continue
          try {
            const parsed = JSON.parse(data)
            if (parsed.type === 'content_block_delta' && parsed.delta?.type === 'text_delta') {
              fullText += parsed.delta.text
              setMessages(prev => prev.map(m => m.id === agentMsgId ? { ...m, content: fullText } : m))
            }
          } catch { /* skip */ }
        }
      }

      setMessages(prev => prev.map(m => m.id === agentMsgId ? { ...m, streaming: false } : m))
      setChatHistory(prev => [...prev, { role: 'assistant', content: fullText }])
    } catch (err) {
      setMessages(prev => prev.map(m =>
        m.id === agentMsgId ? { ...m, content: '⚠ ' + (err.message || 'Something went wrong.'), streaming: false } : m
      ))
      setChatHistory(newHistory.slice(0, -1))
    } finally {
      setIsLoading(false)
    }
  }

  const chips = [
    { label: 'Cost per employee', icon: <svg viewBox="0 0 24 24"><line x1="12" y1="1" x2="12" y2="23" /><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6" /></svg>, q: 'Which location has the highest cost per employee?' },
    { label: 'Over budget?', icon: <svg viewBox="0 0 24 24"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12" /></svg>, q: 'Which locations are over their delivery budget this month?' },
    { label: 'Budget forecast', icon: <svg viewBox="0 0 24 24"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>, q: 'Show me a forecast: will we stay within the $94k annual budget?' },
    { label: 'Optimise schedules', icon: <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg>, q: 'Which locations should reduce delivery frequency to save money?' },
    { label: 'YoY comparison', icon: <svg viewBox="0 0 24 24"><line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" /></svg>, q: 'Compare year-over-year spend across all locations and highlight the biggest increase.' },
    { label: 'Detect anomalies', icon: <svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>, q: 'Are there any unusual delivery patterns or anomalies I should know about?' },
  ]

  return (
    <div className={embedded ? '' : 'ai-agent-panel'}>
      {!embedded && (
        <div className="ai-agent-header">
          <div className="ai-agent-title">
            <div className="ai-agent-icon">
              <svg viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 1 8 8c0 3-1.5 5.5-4 7l-4 3-4-3C5.5 15.5 4 13 4 10a8 8 0 0 1 8-8z" /><circle cx="12" cy="10" r="2.5" /></svg>
            </div>
            <div>
              <div className="ai-agent-name">Droplet – AI Insights Agent</div>
              <div className="ai-agent-sub">Analyzing your delivery data across 12 locations</div>
            </div>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <button onClick={handleReset} style={{ fontSize: '11px', color: 'rgba(255,255,255,.5)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit', padding: '4px 8px', borderRadius: '5px' }}>↺ Reset</button>
            <div className="ai-agent-status"><span className="ai-status-dot" />Ready</div>
          </div>
        </div>
      )}
      {embedded && (
        <div style={{ display: 'flex', justifyContent: 'flex-end', padding: '8px 16px 0', background: 'var(--gray-50)' }}>
          <button onClick={handleReset} style={{ fontSize: '11px', color: 'var(--gray-400)', background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'inherit' }}>↺ Reset chat</button>
        </div>
      )}

      <div style={{ padding: '12px 16px 0', background: 'var(--gray-50)', borderBottom: '1px solid var(--gray-100)' }}>
        <div className="anomaly-strip" onClick={() => sendMessage('Why is Dallas Branch spending 40% more per gallon than other locations?')}>
          <svg viewBox="0 0 24 24"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" /><line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" /></svg>
          <span className="anomaly-strip-text">⚠ Dallas Branch cost-per-gallon is 40% above average – possible over-ordering or inefficient schedule</span>
          <span className="anomaly-strip-cta">Analyse →</span>
        </div>
        <div
          className="anomaly-strip"
          style={{ marginTop: '6px', marginBottom: '12px', background: 'var(--blue-light)', borderColor: '#BFDBFE' }}
          onClick={() => sendMessage('Which locations are on track to exceed their annual water budget?')}
        >
          <svg viewBox="0 0 24 24" style={{ stroke: 'var(--blue)' }}><polyline points="23 6 13.5 15.5 8.5 10.5 1 18" /><polyline points="17 6 23 6 23 12" /></svg>
          <span className="anomaly-strip-text" style={{ color: 'var(--blue-dark)' }}>📈 NYC Midtown usage up 22% MoM – on pace to exceed annual contract by Jun</span>
          <span className="anomaly-strip-cta" style={{ color: 'var(--blue)' }}>Review →</span>
        </div>
      </div>

      <div className="ai-chips">
        <span className="ai-chip-label">Ask Droplet:</span>
        {chips.map(({ label, icon, q }) => (
          <button key={label} className="ai-chip" onClick={() => sendMessage(q)}>
            {icon}{label}
          </button>
        ))}
      </div>

      <div className="ai-chat-area" ref={chatAreaRef}>
        {messages.map(msg => (
          <div key={msg.id} className={`ai-msg ${msg.role}`}>
            <div className="ai-msg-avatar">{msg.role === 'agent' ? 'AI' : 'JM'}</div>
            {msg.streaming && msg.content === '' ? (
              <div className="ai-typing"><span /><span /><span /></div>
            ) : (
              <div className="ai-msg-bubble">{msg.content}{msg.streaming ? '▍' : ''}</div>
            )}
          </div>
        ))}
      </div>

      <div className="ai-input-row">
        <input
          className="ai-input"
          type="text"
          placeholder="Ask about any location, spend, or trend…"
          value={inputValue}
          onChange={e => setInputValue(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && sendMessage()}
          disabled={isLoading}
        />
        <button className="ai-send" onClick={() => sendMessage()} disabled={isLoading}>
          <svg viewBox="0 0 24 24"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
        </button>
      </div>
    </div>
  )
}
