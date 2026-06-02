# Project 6 — Employee Portal AI Prototype

Enterprise AI Enablement prototype for **French Employee Benefits** (mutuelle / complementary health), branded **EB Solutions**. Platform UI defaults to **English** with an **EN / FR / JA** language toggle in the header.

## Structure

```
Project_6/
├── employee-portal-ai/              # React + Vite portal prototype
├── reference-data/                  # Synthetic RAG corpus (JSON + markdown)
├── chat-prompt-library/             # Excel prompt library + rebuild script
├── demo-video/                      # 2-min demo video + recording scripts
├── EB_Solutions_Portal_Demo_Static.zip   # IT handoff — built static site
└── start-portal.sh                  # One-command local dev launcher
```

## Quick Start

```bash
cd employee-portal-ai
npm install
npm run start
```

Open **http://127.0.0.1:5173** in Chrome.

From the project root:

```bash
./start-portal.sh
```

### Production build & preview

```bash
cd employee-portal-ai
npm run build          # output → employee-portal-ai/dist/
npm run preview        # http://127.0.0.1:4173
```

### VS Code / Chrome debug

Use **Launch Chrome against localhost** in `.vscode/launch.json` (targets `http://127.0.0.1:5173`).

## What's Included

### Prototype App (`employee-portal-ai/`)

| Route | Page |
|-------|------|
| `/` | **Home** — hero, KPI strip, action notifications, today's focus, draggable dashboard tiles |
| `/coverage` | **My Coverage** — plans, dependents, benefit schedule, coverage CTAs |
| `/plans/global-health-plus` | **Plan detail** — Global Health Plus (primary plan) |
| `/plans/wellness-pack` | **Plan detail** — Wellness Pack add-on |
| `/top-up` | **Top-Up Flexi** — voluntary benefit catalog & enrollment |
| `/claims` | **Claims** — list, detail, new claim wizard (`?new=true`, `?id=CLM-…`) |
| `/services` | **Services** — catalog, filters, recommendations |
| `/contact` | **Contact** — advisor card, branch office + map, request form, consultation booking |
| `/profile` | **Profile** — editable personal/contact details, family members |

**Navigation**

- Sticky **header** (desktop): Home, Coverage, Top-Up, Claims, Services, Contact, Profile + EN/FR + Ask AI
- Mobile **bottom navigation**: same routes + **Ask AI** on the right
- Plan detail pages linked from Home chips, Coverage cards, and Services

**Home dashboard**

- **Hero** — greeting, plan chips (link to plan detail pages), **Wellness Mileage** loyalty card, primary CTAs
- **KPI strip** — YTD reimbursed, active claims, therapy sessions, family covered, renewal countdown, services count
- **Action required** — unified notification panel for claims needing documents (`Pending Documents`); coral alert styling, item count, deep links to `/claims?id=…`
- **Today's focus** — service recommendations and wellness tips (separate from action notifications; no duplicate claim alerts)
- **Draggable tiles** (layout key `eb-portal-dashboard-tile-order-v5`) — recommendations, mutuelle card, utilization, activity, coverage snapshot, Top-Up, quick actions, advisor, book consultation, profile, family, important dates, member services

**Wellness Mileage**

- Loyalty-style program on the home hero (miles, tier: Platinum / Gold / Silver / Explorer)
- Modal with earn factors and tips (`WellnessMileageModal`, `getWellnessMileage()` in `lib/data.ts`)
- Data driven from employee utilization profile and contract enrollment

**Contact & profile**

- Dedicated advisor (EB Solutions), Opéra branch with Google Maps embed, member request form
- Doctolib-style **consultation booking** (life planning / insurance advisory slots)
- Editable profile and dependent enrollment UI (local state; prototype only)

**AI Benefits Assistant**

- Mock RAG engine (`lib/chatEngine.ts`) — no LLM required
- Rich widgets, citations, **54 guided scenarios**
- Open from header, bottom nav, or contextual CTAs on any page

**Internationalization & UI consistency**

- **EN / FR / JA** portal UI via `PortalContext` and `lib/i18n/` (483 UI strings; Japanese in `translationsJa.ts`)
- Primary CTAs use fixed sizing (`white-space: nowrap`, CSS min-width) so layout stays stable across all three languages
- WCAG-oriented patterns: skip link, `aria-current`, accordions, live regions

**Demo employee:** Tom Cruise (`EMP-2024-10482`) — no login screen; profile is fixed.

**Key source files**

| Area | Path |
|------|------|
| Routes | `src/App.tsx` |
| Home | `src/components/Dashboard.tsx`, `src/components/home/` |
| Data / notifications | `src/lib/data.ts` (`getHomeNotifications`, `getWellnessMileage`, `getDailyInsight`) |
| Plans | `src/lib/plans.ts` |
| Contact / booking | `src/pages/ContactPage.tsx`, `src/lib/contactAdvisor.ts` |
| Profile | `src/pages/ProfilePage.tsx`, `src/context/ProfileContext.tsx` |
| i18n | `src/lib/i18n/` |
| Chat | `src/lib/chatEngine.ts`, `src/components/Chatbot.tsx` |

### Reference Data (`reference-data/`)

Synthetic operational corpus for chatbot and future RAG ingestion. See `reference-data/README.md` for domain layout.

| Area | Content |
|------|---------|
| `products/` | Essentiel Santé, Global Health Plus, Wellness Pack, Top-Up options |
| `employees/` | Demo profiles (Tom Cruise, Thomas Dupont) |
| `policies/` | Policy wording (markdown) |
| `coverage/` | Coverage schedules, BRSS glossary, benefit codes |
| `claims/` | Claims guide, mock records (`claims-status-mock.json`), status aggregates |
| `faq/` | Employee FAQs, **54 chat scenarios**, per-scenario FAQ items |
| `services/` | Wellness services + recommendation rules |
| `chat-operational/` | Scenario bundles, portal manual, market practices, FWA blocklist |
| `metadata/` | RAG schema, access control, escalation triggers, operational manifest |

### Chat Prompt Library (`chat-prompt-library/`)

Excel workbook documenting all **54 scenarios** (v4.0) with system prompts, RAG retrieval prompts, widget types, canonical answers, and test criteria.

```bash
cd chat-prompt-library
.venv/bin/python scripts/rebuild-chat-prompt-library.py
```

| File | Description |
|------|-------------|
| `EB_Solutions_Chat_Prompts_54_Scenarios_v4.0.xlsx` | **Current** — portal v4.0 (Contact, Profile, Plan detail, Wellness Mileage, Action required) |
| `EB_Solutions_Chat_Prompts_49_Scenarios_v3.0_archive_2026-05-26.xlsx` | **Archive** — previous v3.0 export (unchanged) |
| `EB_Solutions_Chat_Prompts_15_Scenarios.xlsx` | **Legacy filename** — original v3.0 export (superseded; kept for reference) |

**v4.0 Excel sheets:** Overview, Scenario Prompts, 3 pillar sheets, RAG Data Index, Guardrails & FWA, Quick Test Prompts, LLM System Config, **Portal Routes**, **Changelog v4.0**, **Widget Catalog**

| Primary pillar | Scenarios | Purpose |
|----------------|----------:|---------|
| App Navigation | 17 | How to use each portal page and feature (incl. Contact, Profile, Plan detail, Wellness Mileage, Action required) |
| Insurance & Claims | 25 | Coverage, claims, Top-Up voluntary benefits |
| Health Market | 12 | French EB market context (FWA out of scope) |

### Demo Video (`demo-video/`)

~2-minute walkthrough with burned-in captions (Playwright screen recording + ffmpeg compose).

- **File:** `demo-video/output/EB_Solutions_Employee_Portal_Demo.mp4` (~5.7 MB)
- **Regenerate:**

```bash
cd demo-video
npm install
npm run build    # record + compose (requires portal built or dev server)
```

Scripts: `record` → `compose` → `build` (see `demo-video/package.json`).

### IT Handoff (static deployment)

Pre-built static site for internal hosting — no Node.js on viewer PCs:

- **File:** `EB_Solutions_Portal_Demo_Static.zip`
- Unzip → deploy `EB_Solutions_Portal_Demo/` to a web server (HTTPS recommended)
- Configure SPA fallback (`/*` → `index.html`) for client-side routes
- Do **not** open `index.html` via `file://`

To refresh the ZIP after code changes:

```bash
cd employee-portal-ai && npm run build
# re-zip employee-portal-ai/dist/ → EB_Solutions_Portal_Demo_Static.zip
```

## Try the Assistant

Open **Ask AI** and try:

1. **Coverage** — "Show me my current plan and benefits"
2. **Recommendations** — "What services do you recommend for me?"
3. **Claims** — "What is the status of my claims?"
4. **Submission** — "How do I submit a dental claim?"
5. **Portal help** — "How do I use the EB Solutions employee portal?"
6. **Market context** — "What is BRSS and how does it relate to my reimbursement?"

Expand **Browse common questions** for all 54 scenarios.

## Demo Scenarios to Click Through

1. **Home** — Wellness Mileage card, **Action required** for dental claim `CLM-2026-001234`, drag tiles, switch EN/FR on hero buttons
2. **Coverage** → **Manage this plan** → `/plans/global-health-plus`
3. **Contact** — advisor details, map, book a consultation slot
4. **Profile** — edit details, view family members
5. **Claims** — filter **Pending Documents**, upload CTA from home notification

## Current Limitations

- No live LLM / Enterprise AI Studio connection (`chatEngine.ts` is rule-based mock)
- No authentication
- Chat answer bodies are mostly English when FR or JA UI is selected
- Profile, contact request, and booking flows are UI-only (no backend persistence)
- All data is fictional — not a legal insurance contract

## Next Steps (LLM Connection)

Replace `employee-portal-ai/src/lib/chatEngine.ts` with an API adapter to Enterprise AI Studio. Prompt architecture, reference data schema, widget rendering, and UX can remain unchanged.
