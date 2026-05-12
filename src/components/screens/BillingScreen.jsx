import { Chart as ChartJS, ArcElement, Tooltip } from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

ChartJS.register(ArcElement, Tooltip)

const spendData = {
  labels: ['Water Delivery', 'Equipment Rental', 'Service Fees'],
  datasets: [{ data: [72, 18, 10], backgroundColor: ['#0066CC', '#00A3A3', '#CBD5E1'], borderWidth: 0, hoverOffset: 4 }],
}
const spendOptions = { responsive: true, maintainAspectRatio: false, cutout: '72%', plugins: { legend: { display: false } } }

const BILLING_ROWS = [
  { name: 'NYC Midtown HQ', detail: '3,840 gal · 3× / month', amount: '$3,456.00' },
  { name: 'Chicago Loop Office', detail: '2,400 gal · Weekly', amount: '$2,160.00' },
  { name: 'San Francisco Office', detail: '2,160 gal · Weekly', amount: '$1,944.00' },
  { name: 'Seattle Campus', detail: '1,920 gal · Weekly', amount: '$1,728.00' },
  { name: 'Austin Tech Campus', detail: '1,440 gal · Bi-weekly', amount: '$1,296.00' },
  { name: '7 Other Locations', detail: 'Combined', amount: '$4,248.00' },
]

const PAST_INVOICES = [
  { month: 'May 2025', num: '#INV-2025-05', amount: '$13,990' },
  { month: 'Apr 2025', num: '#INV-2025-04', amount: '$13,204' },
  { month: 'Mar 2025', num: '#INV-2025-03', amount: '$12,780' },
]

export default function BillingScreen() {
  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-title">Billing & Invoices</div>
          <div className="page-sub">Consolidated billing across all locations</div>
        </div>
        <div className="header-actions">
          <button className="btn btn-secondary">
            <svg viewBox="0 0 24 24" fill="none"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
            Download PDF
          </button>
        </div>
      </div>

      <div className="invoice-header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div style={{ fontSize: '12px', opacity: '.7', letterSpacing: '.5px', textTransform: 'uppercase' }}>Invoice #INV-2025-06</div>
            <div className="invoice-total">$14,832.00</div>
            <div style={{ fontSize: '13px', opacity: '.8' }}>June 2025 – All 12 Locations</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '12px', opacity: '.7', marginBottom: '4px' }}>Payment Status</div>
            <div style={{ background: 'rgba(255,255,255,.2)', padding: '6px 14px', borderRadius: '20px', fontSize: '13px', fontWeight: 600 }}>⏰ Due Jul 1, 2025</div>
          </div>
        </div>
        <div className="inv-meta">
          <div className="inv-meta-item"><label>Billing Period</label><span>Jun 1 – Jun 30, 2025</span></div>
          <div className="inv-meta-item"><label>Account</label><span>Mills Enterprises LLC</span></div>
          <div className="inv-meta-item"><label>Locations Billed</label><span>12 Active Sites</span></div>
        </div>
      </div>

      <div className="row2">
        <div className="card">
          <div className="card-header"><span className="card-title">Breakdown by Location</span></div>
          <div className="card-body">
            {BILLING_ROWS.map((row, i) => (
              <div className="loc-billing-row" key={i}>
                <div>
                  <div className="loc-name">{row.name}</div>
                  <div className="loc-detail">{row.detail}</div>
                </div>
                <div className="loc-amount">{row.amount}</div>
              </div>
            ))}
            <div className="divider" />
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0' }}>
              <span style={{ fontWeight: 600, fontSize: '14px' }}>Total</span>
              <span style={{ fontWeight: 700, fontSize: '16px', color: 'var(--blue)' }}>$14,832.00</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div className="card">
            <div className="card-header"><span className="card-title">Spend by Category</span></div>
            <div className="card-body" style={{ padding: '16px' }}>
              <div style={{ position: 'relative', height: '180px' }}>
                <Doughnut data={spendData} options={spendOptions} />
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '12px', fontSize: '12px' }}>
                {[['#0066CC','Water Delivery','72%'],['#00A3A3','Equipment Rental','18%'],['#CBD5E1','Service Fees','10%']].map(([color, label, pct]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ width: '10px', height: '10px', borderRadius: '2px', background: color, display: 'inline-block' }} />
                      {label}
                    </span>
                    <span style={{ fontWeight: 600 }}>{pct}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="card">
            <div className="card-header"><span className="card-title">Past Invoices</span></div>
            <div className="card-body" style={{ padding: 0 }}>
              {PAST_INVOICES.map((inv, i) => (
                <div key={i} style={{ padding: '10px 16px', borderBottom: i < PAST_INVOICES.length - 1 ? '1px solid var(--gray-100)' : 'none', display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '13px' }}>
                  <div>
                    <div style={{ fontWeight: 500 }}>{inv.month}</div>
                    <div style={{ fontSize: '11px', color: 'var(--gray-400)' }}>{inv.num}</div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontWeight: 600 }}>{inv.amount}</span>
                    <span className="badge badge-green">Paid</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
