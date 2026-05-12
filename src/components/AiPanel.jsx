import { useState } from 'react'
import AiAgentPanel from './AiAgentPanel'
import AiSuggestions from './AiSuggestions'

export default function AiPanel() {
  const [activeTab, setActiveTab] = useState('chat')

  return (
    <div style={{ background: 'var(--white)', border: '1px solid var(--gray-200)', borderRadius: 'var(--radius-xl)', boxShadow: 'var(--shadow-md)', marginBottom: '20px', overflow: 'hidden' }}>

      {/* Panel header with tab switcher */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '16px 20px', background: 'linear-gradient(135deg,#0A1628 0%,#0D2444 100%)', borderBottom: '1px solid rgba(255,255,255,.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{ width: 32, height: 32, background: 'rgba(51,133,214,.25)', border: '1px solid rgba(51,133,214,.4)', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <svg viewBox="0 0 24 24" fill="none" style={{ width: 16, height: 16, stroke: '#3385D6', strokeWidth: 2, strokeLinecap: 'round' }}>
              <path d="M12 2a8 8 0 0 1 8 8c0 3-1.5 5.5-4 7l-4 3-4-3C5.5 15.5 4 13 4 10a8 8 0 0 1 8-8z" /><circle cx="12" cy="10" r="2.5" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700, color: 'white', letterSpacing: '-.2px' }}>Droplet – AI Insights Agent</div>
            <div style={{ fontSize: 11, color: 'rgba(255,255,255,.45)', marginTop: 1 }}>Analyzing your delivery data across 12 locations</div>
          </div>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', background: 'rgba(255,255,255,.08)', borderRadius: '8px', padding: '3px' }}>
          {[
            { key: 'chat', label: 'Chat', icon: <svg viewBox="0 0 24 24" fill="none" style={{ width: 12, height: 12, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg> },
            { key: 'suggestions', label: 'Suggestions', icon: <svg viewBox="0 0 24 24" fill="none" style={{ width: 12, height: 12, stroke: 'currentColor', strokeWidth: 2, strokeLinecap: 'round' }}><circle cx="12" cy="12" r="10" /><line x1="12" y1="8" x2="12" y2="12" /><line x1="12" y1="16" x2="12.01" y2="16" /></svg> },
          ].map(tab => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              style={{
                display: 'flex', alignItems: 'center', gap: '5px',
                padding: '5px 12px', borderRadius: '6px', border: 'none',
                cursor: 'pointer', fontFamily: 'inherit', fontSize: '12px', fontWeight: 600,
                background: activeTab === tab.key ? 'rgba(255,255,255,.15)' : 'none',
                color: activeTab === tab.key ? 'white' : 'rgba(255,255,255,.5)',
                transition: 'all .15s',
              }}
            >
              {tab.icon}{tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Tab content — keep both mounted so chat history survives tab switches */}
      <div style={{ display: activeTab === 'chat' ? 'block' : 'none' }}>
        <AiAgentPanel embedded />
      </div>
      <div style={{ display: activeTab === 'suggestions' ? 'block' : 'none' }}>
        <AiSuggestions />
      </div>
    </div>
  )
}
