# ReadyRefresh Business Hub

A full-stack React 19 + Vite single-page application for managing multi-location water delivery operations. Built for **Mills Enterprises LLC**, the dashboard combines operational management tools with AI-powered insights using Claude (Anthropic).

---

## Table of Contents

- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Getting Started](#getting-started)
- [Architecture](#architecture)
- [Screens](#screens)
- [Components](#components)
- [AI Integration](#ai-integration)
- [Data Layer](#data-layer)
- [Styling](#styling)

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend Framework | React 19 |
| Build Tool | Vite 8 |
| Styling | Custom CSS (`dashboard.css`), DM Sans via Google Fonts |
| Charts | Chart.js 4 + react-chartjs-2 |
| AI Model | Claude (`claude-sonnet-4-5`) via Anthropic API |
| AI Proxy | Vite `configureServer` middleware (Node.js `https` module) |
| JSON Repair | `jsonrepair` |
| Package Manager | npm |

---

## Project Structure

```
ready-refresh-dashboard/
├── public/
│   ├── favicon.svg
│   └── icons.svg
├── src/
│   ├── components/
│   │   ├── modals/
│   │   │   ├── AddLocationModal.jsx      # Add new delivery location form
│   │   │   └── ScheduleModal.jsx         # Bulk schedule change form
│   │   ├── screens/
│   │   │   ├── OverviewScreen.jsx        # Main dashboard
│   │   │   ├── LocationsScreen.jsx       # Locations table + AI recommendations
│   │   │   ├── SchedulingScreen.jsx      # Delivery calendar
│   │   │   ├── BillingScreen.jsx         # Invoices and spend breakdown
│   │   │   ├── ReportsScreen.jsx         # Analytics, charts, AI panel
│   │   │   └── ApprovalsScreen.jsx       # Approval workflow
│   │   ├── AiAgentPanel.jsx              # Droplet streaming chatbot
│   │   ├── AiPanel.jsx                   # Tabbed wrapper (Chat + Suggestions)
│   │   ├── AiSuggestions.jsx             # AI Q&A suggestion cards
│   │   ├── AnalyticsInsights.jsx         # AI-generated analytics panel
│   │   ├── NotificationPanel.jsx         # Slide-in notification drawer
│   │   ├── Sidebar.jsx                   # Left navigation
│   │   └── TopBar.jsx                    # Fixed top navigation
│   ├── data/
│   │   └── dashboardData.js              # Mock data constants
│   ├── utils/
│   │   └── extractJSON.js                # Shared JSON extractor with repair fallback
│   ├── App.jsx                           # Root component, routing state
│   ├── App.css                           # (empty — all styles in dashboard.css)
│   ├── dashboard.css                     # All application styles
│   ├── index.css                         # Body reset
│   └── main.jsx                          # React entry point
├── .env.local                            # ANTHROPIC_API_KEY (gitignored)
├── index.html                            # HTML shell + Google Fonts link
├── server.js                             # Optional standalone Express backend
├── vite.config.js                        # Vite config + AI proxy middleware
└── package.json
```

---

## Getting Started

### Prerequisites

- Node.js 18+
- An Anthropic API key

### Installation

```bash
npm install
```

### Configuration

Create a `.env.local` file in the project root:

```
ANTHROPIC_API_KEY=your_api_key_here
```

### Running the App

```bash
npm run dev
```

Open [http://localhost:5173](http://localhost:5173).

The Vite dev server handles all AI API calls internally via the `configureServer` middleware — no separate backend process is needed.

### Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start Vite dev server with AI middleware |
| `npm run build` | Production build |
| `npm run preview` | Preview production build |
| `npm run server` | Start standalone Express backend (optional) |
| `npm run dev:all` | Start both Vite and Express concurrently |

---

## Architecture

### Request Flow

```
Browser (localhost:5173)
    │
    ├── React UI  (served by Vite)
    │
    └── POST /api/ai
              │
              ▼
        Vite configureServer middleware
        (Node.js — same process as Vite dev server)
              │
              ▼
        Anthropic API
        api.anthropic.com/v1/messages
```

### Why This Approach

Direct browser-to-Anthropic calls are blocked at the organisation level by CORS policy. The Vite middleware intercepts `/api/ai` inside Node.js and forwards requests to Anthropic server-side, so no CORS headers are involved and the API key never reaches the browser.

### Streaming vs Non-Streaming

The single `/api/ai` endpoint handles both modes by inspecting `stream` in the request body:

| Mode | Used by | Behaviour |
|---|---|---|
| `stream: true` | Chatbot | Pipes Anthropic SSE response directly to the browser in real-time |
| Non-streaming | Analytics, Suggestions, Recommendations | Buffers the full response and returns JSON |

---

## Screens

### 1. Overview

The landing screen showing a high-level snapshot of operations.

- **Stat Cards (×4)** — Total Locations (12), Water Delivered this month (84,200 gal), Monthly Spend ($14,832), Active Deliveries (7 this week)
- **Monthly Usage Trend** — Line chart (Jan–Jun) with location filter dropdown
- **Quick Actions** — Shortcuts to Add Location, Bulk Schedule, Download Invoice, Review Approvals
- **Upcoming Deliveries** — Next 4 deliveries with date, gallons, status badge (Scheduled / Confirmed / Pending), and Skip / Edit buttons

---

### 2. Locations

Full list of all 12 delivery sites with filtering and AI-powered improvement recommendations.

- **Filter Bar** — Text search across name, address, and manager; region filter (Midwest / Northeast / South / West); status filter (Active / Pending / Suspended)
- **Location Table** — Columns: Location + address, Region, Manager, Frequency, Usage/Mo, Status badge, Recommendations button, Actions
- **Recommendations Panel** — Clicking the Recommendations button expands an inline panel beneath the row showing 3 AI-generated improvement cards, each with:
  - Area tag (Cost / Schedule / Efficiency / Staffing / Volume)
  - Priority badge (High / Medium / Low)
  - One-line issue description
  - One concrete recommended action
- **Loading States** — Button shows a spinning icon and "Loading…" while AI is fetching. Expanded panel shows "Loading recommendations for [Location Name]…"
- **Caching** — All 12 locations fetched in one API call and cached in `localStorage` for 1 hour

---

### 3. Scheduling

Delivery calendar for June 2025.

- **View Toggle** — Calendar / List tabs
- **Calendar Grid** — 7-column monthly grid; blue cells for scheduled deliveries (with location names), amber cells for holiday skips, bold border on today
- **Navigation** — Prev / Today / Next buttons
- **Legend** — Delivery (blue) / Holiday Skip (amber)
- **Frequency Table** — Each location's frequency, next and last delivery dates, with a Modify button

---

### 4. Billing & Invoices

Consolidated financial view across all locations.

- **Invoice Header** — Gradient blue banner with invoice number (#INV-2025-06), total ($14,832.00), due date, billing period, account name, and sites billed
- **Breakdown by Location** — Line-item spend per location with delivery detail
- **Spend by Category** — Doughnut chart: Water Delivery 72%, Equipment Rental 18%, Service Fees 10%
- **Past Invoices** — Previous 3 months with amounts and Paid status badges
- **Download PDF** button in the page header

---

### 5. Reports & Insights

The analytics and AI interaction hub.

**KPI Cards (×3)**
- Total Gallons YTD: 487,200 (↑14% vs prior year)
- Avg Cost per Employee: $4.82/mo
- YTD Spend: $86,244 vs $94k annual budget

**AI Panel (tabbed)**

| Tab | Description |
|---|---|
| Chat | "Droplet" streaming chatbot with anomaly alert strips, 6 quick-ask chips, full in-session conversation history, and a Reset button |
| Suggestions | Fetches AI answers to 6 pre-defined operational questions on mount. Expandable accordion cards with priority badges and next-step actions. Cached 1 hour with a Refresh button |

**Charts**
- Gallons Delivered by Location — Bar / Line toggle for the top 7 locations
- Year-over-Year Spend — Dual-line comparison of 2024 vs 2025 (Jan–Jun)

**Top Consuming Locations** — Horizontal progress bars for the 5 highest-volume sites

---

### 6. Approvals

Workflow screen for manager-submitted change requests.

- **Pending Requests (×2)**
  - Austin Tech Campus — Order Increase (×2 volume), +$648/mo, requested by Lisa Park
  - Dallas Branch — Frequency Upgrade (Monthly → Bi-weekly), +$480/mo, requested by Jason Wright
  - Each card: type label, title, requestor, date, cost impact, quoted justification, Approve / Reject / More Info buttons
- **Recently Resolved** — Last 3 decisions with Approved / Rejected badges
- **Approval Stats** — 94% approval rate, 1.2-day average response time, 17 resolved YTD

---

## Components

### Layout

| Component | Description |
|---|---|
| `TopBar` | Fixed top bar with logo, "Business Hub" badge, global search (redirects to Locations), notification bell with unread dot, user pill (Jordan Mills / Account Owner) |
| `Sidebar` | Fixed left nav with active highlighting, badge counts (12 locations, 2 approvals), sections: Main, Workflow, Account |
| `NotificationPanel` | Slide-in drawer from the right with 5 notifications, colour-coded dots, and timestamps |

### Modals

| Component | Description |
|---|---|
| `AddLocationModal` | Form: name, street address, city, state, frequency, manager, estimated gallons/month |
| `ScheduleModal` | Bulk change form: scope, change type, start/end dates, reason, and an affected-locations warning banner |

### AI Components

| Component | Description |
|---|---|
| `AiPanel` | Tabbed wrapper with dark gradient header. Hosts Chat and Suggestions tabs. Both tabs stay mounted so chat history survives tab switches |
| `AiAgentPanel` | Droplet streaming chatbot. Accepts `embedded` prop to suppress its own header when hosted inside AiPanel |
| `AiSuggestions` | Pre-defined Q&A panel. Fetches on mount, cached 1 hour, manual Refresh button |
| `AnalyticsInsights` | (Available) Generates insight cards, efficiency ranking table, and recommendations via a single non-streaming AI call |

---

## AI Integration

### Three AI-Powered Features

#### 1. Droplet Chatbot — Reports → Chat Tab

| Property | Value |
|---|---|
| Model | `claude-sonnet-4-5` |
| Mode | Streaming SSE |
| Context | Full `DASHBOARD_CONTEXT` injected as system prompt |
| Memory | Full conversation history in component state (session only) |

#### 2. Operational Suggestions — Reports → Suggestions Tab

| Property | Value |
|---|---|
| Model | `claude-sonnet-4-5` |
| Mode | Non-streaming |
| Questions | Cost inefficiency, budget tracking, anomalies, frequency optimisation, approval priorities, biggest risk |
| Output | `{ suggestions: [{ question, answer, priority, action }] }` |
| Cache | `localStorage` key `rr_suggestions_cache`, TTL 1 hour |

#### 3. Location Recommendations — Locations Screen

| Property | Value |
|---|---|
| Model | `claude-sonnet-4-5` |
| Mode | Non-streaming |
| Scope | All 12 locations in a single API call |
| Output | `{ suggestions: { "Location Name": [{ area, priority, issue, action }] } }` |
| Cache | `localStorage` key `rr_location_suggestions`, TTL 1 hour |

### Shared JSON Utility — `src/utils/extractJSON.js`

All AI responses pass through this shared utility which:

1. Strips markdown code fences (` ```json ``` `) Claude sometimes adds
2. Uses bracket-matching to extract the outermost `{}` object
3. Tries native `JSON.parse` first (fast path)
4. Falls back to `jsonrepair` if parsing fails — handles unescaped quotes, trailing commas, single-quoted strings, and other common formatting issues from LLM output

---

## Data Layer

All mock data is defined in `src/data/dashboardData.js`.

| Export | Contents |
|---|---|
| `DASHBOARD_CONTEXT` | Full account context passed to the AI: 12 locations with spend, gallons, employees, cost/employee, delivery trend, and notes; YoY monthly figures; pending approvals |
| `LOCATIONS_TABLE` | Table row data: name, address, region, manager, frequency, gallons/month, status |
| `CALENDAR_DELIVERIES` | June 2025 schedule keyed by day (1–30); values are arrays of location names or `'holiday'` |
| `UPCOMING_DELIVERIES` | Next 4 deliveries: location, date, gallons, status |
| `NOTIFICATIONS` | 5 notification entries with colour coding and timestamps |

---

## Styling

All styles live in `src/dashboard.css`.

| Section | What it covers |
|---|---|
| CSS custom properties | Full colour palette (blue, teal, gray scale, green, amber, red), spacing tokens (sidebar 240px, topbar 64px), shadows, border-radius |
| Layout | Topbar, sidebar, main content area |
| Buttons | Primary, secondary, danger, small (btn-sm) variants |
| Cards | Base card, header, body, 2-column row grid |
| Stat cards | Icon wrap colour variants (blue, teal, green, amber) |
| Data components | Tables, badges, filter bars, search boxes, progress bars |
| Calendar | Grid cells, delivery pills, holiday pills, today highlight |
| Billing | Invoice header gradient, location billing rows |
| Modals | Overlay, container, form inputs and selects |
| AI panel | Dark gradient header, streaming chat bubbles, typing indicator, chip buttons, anomaly strips |
| Animations | `pulse-dot`, `fadeUp`, `bounce-dot`, `shimmer` (skeleton loader), `spin` (loading spinner) |
| Responsive | 900px — sidebar collapses, grids stack; 560px — full single-column layout |
