export const DASHBOARD_CONTEXT = {
  account: "Mills Enterprises LLC",
  totalLocations: 12,
  ytdGallons: 487200,
  ytdSpend: 86244,
  annualBudget: 94000,
  avgCostPerEmployee: 4.82,
  monthlySpend: 14832,
  locations: [
    { name: "NYC Midtown HQ", region: "Northeast", gallons: 23040, spend: 3456, freq: "3x/month", employees: 240, costPerEmp: 14.4, trend: "up22", note: "22% MoM surge – may breach contract" },
    { name: "Chicago Loop Office", region: "Midwest", gallons: 14400, spend: 2160, freq: "Weekly", employees: 150, costPerEmp: 14.4, trend: "stable" },
    { name: "San Francisco Office", region: "West", gallons: 12960, spend: 1944, freq: "Weekly", employees: 120, costPerEmp: 16.2, trend: "up8" },
    { name: "Seattle Campus", region: "West", gallons: 11520, spend: 1728, freq: "Weekly", employees: 100, costPerEmp: 17.28, trend: "stable" },
    { name: "Austin Tech Campus", region: "South", gallons: 8640, spend: 1296, freq: "Bi-weekly", employees: 80, costPerEmp: 16.2, trend: "up15" },
    { name: "Dallas Branch", region: "South", gallons: 5760, spend: 1152, freq: "Monthly", employees: 40, costPerEmp: 28.8, trend: "warn", note: "Cost/gal $2.40 vs fleet avg $1.71 – 40% above average" },
    { name: "Boston Innovation", region: "Northeast", gallons: 4320, spend: 648, freq: "Bi-weekly", employees: 35, costPerEmp: 18.5, trend: "stable" },
    { name: "Miami Office", region: "South", gallons: 3840, spend: 576, freq: "Monthly", employees: 30, costPerEmp: 19.2, trend: "stable" },
    { name: "Atlanta Hub", region: "South", gallons: 2880, spend: 432, freq: "Monthly", employees: 25, costPerEmp: 17.3, trend: "stable" },
    { name: "Denver Campus", region: "West", gallons: 2160, spend: 324, freq: "Monthly", employees: 20, costPerEmp: 16.2, trend: "stable" },
    { name: "Portland Office", region: "West", gallons: 1920, spend: 288, freq: "Monthly", employees: 18, costPerEmp: 16.0, trend: "stable" },
    { name: "Phoenix Branch", region: "South", gallons: 1440, spend: 252, freq: "Monthly", employees: 15, costPerEmp: 16.8, trend: "stable" },
  ],
  yoy: {
    jan: [11800, 13200], feb: [12100, 13700], mar: [12350, 13980],
    apr: [12700, 14100], may: [12900, 13990], jun: [13200, 14832]
  },
  pendingApprovals: [
    { location: "Austin Tech Campus", type: "Order Increase", requestedBy: "Lisa Park", estImpact: "+$648/mo", date: "Jun 14 2025" },
    { location: "Dallas Branch", type: "Frequency Upgrade", requestedBy: "Jason Wright", estImpact: "+$480/mo", date: "Jun 12 2025" }
  ]
}

export const LOCATIONS_TABLE = [
  { name: "Chicago Loop Office", address: "200 W Adams St, Chicago IL", region: "Midwest", manager: "Sara Kim", freq: "Weekly", gallons: "2,400 gal", status: "Active" },
  { name: "Austin Tech Campus", address: "3900 N Capital of Texas Hwy, Austin TX", region: "South", manager: "—", freq: "Bi-weekly", gallons: "1,440 gal", status: "Pending" },
  { name: "NYC Midtown HQ", address: "1251 6th Ave, New York NY", region: "Northeast", manager: "Derek Chen", freq: "3× / Month", gallons: "3,840 gal", status: "Active" },
  { name: "Seattle Campus", address: "400 Broad St, Seattle WA", region: "West", manager: "Mia Torres", freq: "Weekly", gallons: "1,920 gal", status: "Active" },
  { name: "Dallas Branch", address: "2100 McKinney Ave, Dallas TX", region: "South", manager: "Jason Wright", freq: "Monthly", gallons: "960 gal", status: "Suspended" },
  { name: "San Francisco Office", address: "101 Market St, San Francisco CA", region: "West", manager: "Priya Nair", freq: "Weekly", gallons: "2,160 gal", status: "Active" },
]

export const CALENDAR_DELIVERIES = {
  3: ['Chicago Loop', 'SF Office'],
  7: ['NYC Midtown'],
  10: ['Seattle'],
  12: ['Austin', 'Dallas'],
  17: ['Chicago Loop'],
  19: ['Austin'],
  20: ['NYC Midtown'],
  22: ['Seattle'],
  24: ['SF Office', 'Chicago'],
  27: ['NYC Midtown'],
  4: 'holiday'
}

export const UPCOMING_DELIVERIES = [
  { location: "Chicago Loop Office", date: "Tomorrow, Jun 17", gallons: "480 gal", status: "Scheduled" },
  { location: "Austin Tech Campus", date: "Jun 19", gallons: "720 gal", status: "Scheduled" },
  { location: "NYC Midtown HQ", date: "Jun 20", gallons: "960 gal", status: "Confirmed" },
  { location: "Seattle Campus", date: "Jun 22", gallons: "360 gal", status: "Pending" },
]

export const NOTIFICATIONS = [
  { color: "amber", text: "Order increase request from Austin Tech Campus – awaiting approval", time: "2 min ago" },
  { color: "blue", text: "Delivery scheduled for Chicago Loop Office tomorrow at 9 AM", time: "1 hour ago" },
  { color: "green", text: "Invoice #INV-2025-06 generated – $14,832.00 total", time: "Yesterday" },
  { color: "blue", text: "New manager assigned to Seattle HQ", time: "2 days ago" },
  { color: "amber", text: "Frequency upgrade requested by Dallas Branch", time: "3 days ago" },
]
