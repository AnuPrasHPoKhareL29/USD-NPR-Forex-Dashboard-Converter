<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, run `npx --no-install next internal agent-feedback-instructions` once from the directory whose `package.json` declares `next` without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

# AGENTS.md — USD/NPR Forex Dashboard & Converter

## 1. Project Overview
Build a clean, responsive Next.js App Router dashboard that tracks official Nepal Rastra Bank (NRB) USD-to-NPR exchange rates (buying rate, selling rate, spread, and increase/decrease trend compared to the previous published rate) alongside a two-way USD ↔ NPR currency converter and recent rate history table.

---

## 2. Tech Stack & Commands
- **Language:** TypeScript (strict mode)
- **Framework:** Next.js 16 (App Router) + React
- **Styling:** Tailwind CSS (no third-party UI component libraries)
- **Package Manager:** `npm`
- **Commands:**
  - `npm run dev` — Run local development server (`http://localhost:3000`)
  - `npm run lint` — Run ESLint checks
  - `npm run build` — Run production build and TypeScript type verification

---

## 3. Data Source & NRB API Specification
- **Endpoint:** `GET https://www.nrb.org.np/api/forex/v1/rates`
- **Required Query Parameters:**
  - `page=1`
  - `per_page=10`
  - `from=YYYY-MM-DD` (set to 10 days prior to `to` so weekends/holidays always return at least 2 published dates)
  - `to=YYYY-MM-DD` (today's date)
- **Response Structure:**
  - `data.payload[]` — Array of daily rate tables, each containing:
    - `date`: string (`YYYY-MM-DD`)
    - `published_on`: string
    - `modified_on`: string
    - `rates[]`: Array of currency objects containing:
      - `currency`: `{ iso3: "USD", name: "U.S. Dollar", unit: 1 }`
      - `buy`: string (e.g. `"147.76"`) — parse as `number` and divide by `currency.unit`
      - `sell`: string (e.g. `"148.36"`) — parse as `number` and divide by `currency.unit`
- **Reliability & Fallback Rule:**
  - Fetch NRB data **only on the server** (`src/lib/nrb.ts` and `src/app/api/rates/route.ts`), never directly from browser client components.
  - Apply an `AbortController` timeout (e.g., 6 seconds). If the NRB API fails, times out, or returns fewer than 2 entries, return a realistic fallback dataset (`isFallback: true`) so the UI never breaks.

---

## 4. Coding Conventions & Guardrails
- **Directory Structure:**
  - `src/types/forex.ts` — Shared TypeScript interfaces (`UsdRatePoint`, `ForexDashboardData`, `RateDirection`)
  - `src/lib/nrb.ts` — Server-side NRB fetcher, parser, delta calculator, and fallback data
  - `src/app/api/rates/route.ts` — Internal JSON endpoint (`GET /api/rates`) supporting manual client refresh
  - `src/components/RateCard.tsx` — Displays Buy Rate, Sell Rate, or Spread with directional badge
  - `src/components/CurrencyConverter.tsx` — Interactive USD ↔ NPR calculator (`"use client"`)
  - `src/components/RateHistoryTable.tsx` — Recent 5–7 published days table with daily buy/sell change
  - `src/app/page.tsx` — Main dashboard layout combining server-rendered initial data with interactive client controls
- **Client vs. Server Boundaries:** Keep Server Components as the default. Add `"use client"` only to components requiring state or user interaction (`CurrencyConverter`, refresh button wrapper).
- **No Unnecessary Dependencies:** Do not install chart libraries, icon packs, or CSS frameworks; use Tailwind CSS and simple Unicode/inline SVG icons.

---

## 5. Master Implementation Plan (All Phases)

### Phase 1: Types & Server Data Layer
1. Create `src/types/forex.ts` defining clean types for daily USD rates (`date`, `buy`, `sell`, `spread`, `buyChange`, `sellChange`, `direction: "up" | "down" | "unchanged"`) and API response metadata (`publishedOn`, `isFallback`, `history`).
2. Create `src/lib/nrb.ts` to fetch the last 10 days of NRB rates, filter for `currency.iso3 === "USD"`, sort chronologically, compute buy/sell deltas against the previous published day, and fall back cleanly if offline/unreachable.
3. Create `src/app/api/rates/route.ts` returning `ForexDashboardData` as JSON with `Cache-Control` / revalidation (`revalidate = 300`).

### Phase 2: UI Components
1. Build `src/components/RateCard.tsx` showing:
   - Card label (`NRB Buying Rate`, `NRB Selling Rate`, `Buy/Sell Spread`)
   - Prominent NPR value formatted to 2 decimal places (`NPR 147.76`)
   - Trend badge: green `▲ +X.XX` when increasing, red `▼ -X.XX` when decreasing, neutral `— 0.00` when unchanged.
2. Build `src/components/CurrencyConverter.tsx` (`"use client"`):
   - Toggle direction between `USD → NPR` and `NPR → USD`
   - Toggle rate type between **Buying Rate** (exchanging USD into NPR) and **Selling Rate** (buying USD with NPR)
   - Instant numeric input and formatted result output with clear rate breakdown.
3. Build `src/components/RateHistoryTable.tsx`:
   - Clean responsive table displaying the last 5–7 published dates, Buy Rate, Sell Rate, and Daily Change indicator.

### Phase 3: Main Dashboard Assembly
1. Update `src/app/page.tsx` and `src/app/layout.tsx` metadata:
   - Header displaying app title, NRB published date badge, live vs. fallback status indicator, and a manual **Refresh Rates** button (fetching `/api/rates`).
   - 3-column summary grid (`RateCard` for Buy, Sell, and Spread).
   - 2-column main section pairing `CurrencyConverter` and `RateHistoryTable`.
   - Footer noting official Nepal Rastra Bank reference rates.

### Phase 4: Verification & Polish
1. Run `npm run lint` and fix any ESLint or hook warnings.
2. Run `npm run build` and fix any TypeScript or Next.js Server/Client boundary errors.
3. Verify edge cases: empty/negative converter input, API timeout fallback rendering, and mobile responsiveness.