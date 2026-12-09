# AgriSmart Sri Lanka — Complete Build Plan

> Historical planning snapshot. Its n8n workflow plan is obsolete; the n8n integration and workflow files have been removed from the current project.

Audience: you, and the coding agent (Antigravity) that will execute this.
Goal: turn the current front-end demo into a working, integrated, persistent platform with a consistent design.

How to use this file:

1. Put it in the repo root as `AGRISMART_BUILD_PLAN.md`.
2. Save the block in section 1 as `AGENTS.md` (or into Antigravity's rules/instructions setting; check where your version reads project rules).
3. Paste the kickoff prompt in section 2.
4. Run the phases in section 6 **one at a time**. Commit after each phase. Do not let the agent start the next phase until the "Done when" checks of the current one pass.

I have not checked Antigravity's current UI, so this plan is tool-agnostic: every phase is a self-contained task.

---

## 0. What I found in the project (audit)

I extracted the zip, installed dependencies, ran `tsc --noEmit` (clean), ran a production build (passes, 35 routes), and called the API routes with curl. My sandbox had no internet, so I could not test live Gemini, live Open-Meteo, or MongoDB, and I patched out Google Fonts in a throwaway copy to build. I have **not** looked at the rendered UI; design notes in section 5 come from reading the code.

### Verified problems

| # | Problem | Evidence |
|---|---------|----------|
| 1 | **Login accepts any password and ignores the role.** The "token" is a fake string, nothing is stored, no cookie, no session. | `POST /api/auth/login` with password `WRONG` returned `success: true`. |
| 2 | **No route protection.** Every portal is open to anyone. | `GET /admin/users` returned 200 without logging in. No `middleware.ts` exists. |
| 3 | **The UI does not use the backend.** Only `/login` calls an API route. The other 6 routes are never called by any page. Pages import services and engines straight into client components. | `grep fetch(` across `src/app` and `src/components` finds only login. |
| 4 | **Gemini cannot run from the UI.** `geminiAgriculturalService` is imported into client components, where `process.env.GEMINI_API_KEY` is not available, so the code always takes the offline fallback. Even server-side, the hard-coded model `gemini-1.5-flash` returns 404 on the Gemini API now, and `@google/generative-ai` is the deprecated SDK (replacement: `@google/genai`). | Source read plus Google forum and GitHub reports. Check the current model list at https://ai.google.dev/gemini-api/docs/models. |
| 5 | **No persistence.** `User` and `Farm` Mongoose models exist, but nothing calls `connectToDatabase()`. `scripts/seed.mjs` only prints "Seeded 25 districts…" and inserts nothing. All saves (farm profile, add plot, publish harvest, post requirement, publish directive, offers) update component state and are lost on refresh. | Source read. |
| 6 | **Modules are not connected to each other.** National supply and demand are hard-coded per crop (`baseDemandMT`, `baseSupplyMT`). Farmer cultivations do not feed supply. Disease diagnoses do not feed surveillance. Harvest listings do not create orders. Notifications, orders, food-waste, climate alerts, and surveillance clusters are constants in the page files. | `demandForecastingEngine.ts`, `ORDERS`, `SURPLUS_ALERTS`, `ALERTS` constants. |
| 7 | **n8n webhook is unauthenticated.** The secret is only checked when a header is sent, and the code falls back to a hard-coded default secret. It only returns a log string; nothing is stored or dispatched. | Request without any secret returned success. |
| 8 | **Market prices API filter is broken.** `?market=Dambulla` returns 0 rows because stored names are `Dambulla Dedicated Economic Centre` etc. The UI offers "Kandy Wholesale Market" but no data exists for it. Only 12 price rows exist. | curl output. |
| 9 | **Language switch does nothing for most text.** `translations.ts` has EN/SI/TA, but no component reads `t`. | `grep` for `t.` usage found none. |
| 10 | **Next.js 14.2.15 is vulnerable to CVE-2025-29927** (authorization bypass when auth lives in middleware). Fixed in 14.2.25 and later. Relevant because Phase 3 adds auth. | NVD / Next.js advisory. Run `npm audit` for newer advisories. |
| 11 | `.env.example` contains a fake Atlas URI (`demo:demo@cluster0.example.mongodb.net`) and default secrets; `jsonwebtoken` is installed but unused (and does not run in the Edge middleware runtime). | Source read. |

### Data honesty issue

README and UI present prices as "HARTI live" and demand as "national forecast", but all of it is hand-written demo data. Do not ship that to real farmers as if it were official. Every dataset must carry a `source` and `asOf` field, and the UI must show a "Demo data" or "Source / last updated" badge until real data is imported.

---

## 1. Project rules (save as `AGENTS.md`)

```
# AgriSmart Sri Lanka — agent rules

- Stack: Next.js (App Router) + TypeScript strict + Tailwind + MongoDB/Mongoose + Zod. Do not switch frameworks.
- Never hard-code business data inside page components. Pages call API routes (or server components calling the data layer). Constants are allowed only in seed files and lookup tables.
- Server-only code (Mongoose, Gemini, env secrets, bcrypt) must never be imported from a "use client" file. Use `import "server-only"` in those modules.
- Every API route: validate input with Zod, check the session and role, return `{ success, data | error }`, never leak stack traces.
- Authorization is enforced in BOTH middleware and each route handler / server layout (defense in depth).
- Every list/detail view must implement loading, empty, error, and success states.
- Every user-visible string goes through the i18n dictionary (en, si, ta). No hard-coded English in components.
- Do not invent agronomic or chemical advice. Treatment advice comes from the verified knowledge base; AI output is advisory and labelled.
- For Gemini: use the current `@google/genai` SDK and a model name read from `GEMINI_MODEL` env. Look up the current model list at https://ai.google.dev/gemini-api/docs/models. Do not use gemini-1.5-*.
- Before declaring a task done: `npx tsc --noEmit`, `npm run lint`, `npm run build`, and the phase's "Done when" checks must pass. Report what you actually ran.
- Small commits, one phase per branch.
```

---

## 2. Kickoff prompt (paste once)

```
Read AGENTS.md and AGRISMART_BUILD_PLAN.md fully. Do not write code yet.
1. Confirm you understand the 11 audit findings in section 0 by listing, for each, the file(s) you will change.
2. Propose any deviations from the plan with reasons.
3. Then wait. I will tell you which phase to execute.
For each phase I give you: implement only that phase, run the checks in its "Done when" list, and finish with a short report: files changed, commands run with results, anything you could not verify.
```

Then per phase: `Execute Phase N from AGRISMART_BUILD_PLAN.md.`

---

## 3. Target architecture

```
src/
  app/                    pages (thin) + app/api/** route handlers
  components/
    ui/                   design-system primitives (Phase 2)
    shared/ landing/ maps/
  lib/
    server/               "server-only": db, models, repositories, services (weather, gemini, forecasting), auth, n8n
    shared/               zod schemas, types, constants, i18n dictionary, formatters
    client/               fetch helpers, hooks (SWR or TanStack Query)
  middleware.ts           coarse auth + role gate
scripts/seed.ts           real, idempotent seeding
tests/                    vitest (unit/integration) + playwright (e2e)
```

Decisions (change them only with a reason):

- **Database is required for real mode.** Use a local MongoDB (`mongodb://localhost:27017/agrismart`, Docker is fine) or a free Atlas cluster. Remove the silent "no DB, pretend it works" fallback for writes; that behavior is what made the demo look finished. Keep graceful fallback only for external services (weather, Gemini), and label it in the UI when active.
- **Auth:** email + password, bcrypt hashes, session in a signed `httpOnly`, `SameSite=Lax`, `Secure` (in production) cookie using `jose` (Edge compatible). Roles: `farmer | government | buyer | admin`.
- **Client data fetching:** one library (SWR or TanStack Query) for caching, revalidation, and optimistic updates.
- **Demo mode:** `SEED_DEMO=true` creates the four demo accounts with hashed passwords. `NEXT_PUBLIC_DEMO_MODE=true` shows the persona switcher. Both are off in production.

### Data model (Mongoose collections)

| Collection | Key fields | Used by |
|-----------|-----------|---------|
| `User` | email, passwordHash, role, name, phone, district, organization, language, active | auth, admin |
| `Farm` | ownerId, name, districtId, dsDivision, agroZone, elevationM, location (GeoJSON), landSizeAcres, soilType, soilPh, waterSource, landType | farmer, gov map |
| `Cultivation` | farmId, ownerId, cropId, acres, plantedDate, expectedHarvestDate, expectedYieldKg, status | farmer, supply aggregation |
| `HarvestListing` | cultivationId, ownerId, cropId, quantityKg, expectedDate, askingPricePerKg, grade, status | farmer, buyer |
| `BuyerRequirement` | buyerId, cropId, targetQuantityKg, deadline, preferredDistricts, maxPricePerKg, quality, status | buyer, farmer |
| `Offer` | listingId or requirementId, fromUserId, toUserId, quantityKg, pricePerKg, message, status (pending/accepted/rejected/withdrawn) | marketplace |
| `Order` | offerId, buyerId, farmerId, cropId, quantityKg, pricePerKg, deliveryDate, status | buyer, farmer, gov |
| `DiseaseReport` | userId, farmId, districtId, cropId, diseaseName, pathogenType, screeningScore (provisional operational score), source (ai/kb), imageRef (optional), createdAt | farmer, surveillance |
| `Notification` | audience {userId? role? districtIds?}, type, severity, title, body, link, readBy[], createdAt | all portals |
| `Directive` | authorId, title, body, targetDistricts, targetRoles, validUntil | gov, notifications |
| `MarketPrice` | marketId, cropId, date, farmgate, wholesale, retail, source, asOf | farmer, buyer, forecasting |
| `Market` | id, name, districtId, coordinates | prices, transport calc |
| `District`, `Crop` | move the existing `sriLankaDistricts.ts` / `sriLankaCrops.ts` data into the DB; admin can edit | all engines |
| `WeatherCache` | districtId, fetchedAt, payload | weather, climate |
| `AuditLog` | actorId, action, entity, entityId, at | admin |

Indexes: `Farm.location` 2dsphere, `Cultivation(cropId, expectedHarvestDate)`, `DiseaseReport(districtId, createdAt)`, `Notification(audience.userId, createdAt)`, `MarketPrice(cropId, marketId, date)`.

### API surface

| Route | Methods | Roles |
|-------|---------|-------|
| `/api/auth/login`, `/logout`, `/me` | POST, POST, GET | public / any |
| `/api/farms`, `/api/farms/[id]` | GET, POST, PATCH | farmer (own), gov/admin (read) |
| `/api/cultivations` (+ `/[id]`) | GET, POST, PATCH, DELETE | farmer (own) |
| `/api/crop-recommendation` | POST | farmer, public demo (rate limited) |
| `/api/weather?district=` | GET | any logged in |
| `/api/disease-detection` | POST | farmer (rate limited) |
| `/api/disease-reports` | GET (aggregated for gov), POST | farmer, gov |
| `/api/market-prices`, `/api/transport-estimate` | GET | any logged in |
| `/api/harvest-listings`, `/api/buyer-requirements` | GET, POST, PATCH | farmer / buyer |
| `/api/offers`, `/api/orders` | GET, POST, PATCH | farmer, buyer |
| `/api/forecast/national`, `/api/forecast/crop/[id]` | GET | gov, admin (summary for farmer) |
| `/api/notifications` (+ `/read`) | GET, POST, PATCH | any (own) |
| `/api/directives` | GET, POST | gov (write) |
| `/api/admin/users`, `/datasets`, `/health` | GET, POST, PATCH | admin |
| `/api/webhooks/n8n` | POST | secret header required |

---

## 4. Integration map (how modules must talk to each other)

This is the heart of "every module integrated". Each flow below is an acceptance test in section 7.

1. **Farm profile drives everything.** Farmer saves a farm → `Farm` document → default inputs for Crop Recommendations, district for Weather, pin on the government map, district for notifications.
2. **Cultivation → supply → forecast → recommendation (the glut loop).**
   Farmer adds a cultivation → `Cultivation` → forecasting aggregates expected harvest per crop and district by month and adds it to a documented baseline → status becomes Shortage / Balanced / Oversupply → recommendation engine's "National Demand & Economics" factor reads that status and suggests alternatives → if status crosses the oversupply threshold, create a `Notification` and fire n8n workflow B.
3. **Harvest → marketplace → order.**
   Farmer publishes a listing from a cultivation → visible to buyers → buyer sends an `Offer` → farmer gets a notification → farmer accepts → `Order` created, listing quantity reduced, cultivation marked partly/fully contracted → both portals show the order; government food-waste view counts unsold or glut volume.
4. **Buyer requirement → farmer match.** Buyer posts a requirement → farmers with matching crop in preferred districts get a notification (workflow D) and see it under Buyers → farmer submits an offer → same offer/order path as flow 3.
5. **Disease → surveillance → broadcast.**
   Farmer diagnosis saves a `DiseaseReport` → government surveillance aggregates by district + disease over a rolling window → cluster appears when reports ≥ configurable threshold → officer sends a broadcast `Directive` → farmers in affected districts get a notification (workflow C).
6. **Weather → alerts.** Weather service caches Open-Meteo per district → alert rules produce flood/drought/heat watches → government climate page lists active watches → scheduled n8n workflow A creates notifications for farmers in affected districts → farmer weather page shows harvest advisory tied to their active cultivations' stage.
7. **Prices.** Admin imports price data (CSV upload) into `MarketPrice` → farmer bulletin, transport estimator, buyer reference prices, and the forecast's price trend all read the same table.
8. **Directives.** Officer publishes a directive → stored → notification fan-out to target districts/roles → shows in farmer notifications and government reports list.
9. **Admin.** Admin edits crops/districts/markets → engines read from the DB so edits take effect; user management (create, deactivate, reset password); `/api/admin/health` really pings MongoDB, Gemini (lightweight call), Open-Meteo, and n8n.

Forecast honesty rule: the platform's own registered supply covers only registered farmers. The engine must show "registered supply" and "baseline estimate" as separate numbers and label the baseline with its source, instead of mixing them into one invented total.

---

## 5. Design system and UI fixes

What the code shows today: a clean slate/emerald look, Inter font, bordered white cards, one accent color per role (emerald, blue, amber, violet), sticky sidebar, mobile bottom nav. Good bones. Problems I can see in the code:

- `tailwind.config.ts` references CSS variables `--border` and `--ring` that are never defined in `globals.css`; colors are hard-coded hex, so there are no real tokens.
- Inter is loaded with the `latin` subset only. **Sinhala and Tamil text will fall back to random system fonts.** Add Noto Sans Sinhala and Noto Sans Tamil (via `next/font/google` with the `sinhala` and `tamil` subsets) and put them in the font stack.
- The viewport sets `maximumScale: 1`, which blocks pinch zoom (accessibility problem, especially for older farmers). Remove it.
- Mobile bottom nav shows only the first 4 of 10 farmer items, with no way to reach the rest except the drawer. Add a "More" item.
- The sidebar's "Back to Home" uses a logout icon but is not a logout. Replace with a real Sign out.
- The floating persona switcher (`QuickRoleSwitcher`) sits over content and the mobile bottom nav, and becomes a privilege-escalation shortcut once real auth exists. Show it only when `NEXT_PUBLIC_DEMO_MODE=true`.
- Nav labels, page titles and the language labels inside the shell are English-only.
- No shared components: every page re-implements tables, empty states, modals, and success banners with raw Tailwind.

### Tokens (define once in `globals.css`, map in `tailwind.config.ts`)

- Brand: emerald scale for primary (keep `#059669` as 600). Role accents stay: farmer emerald, government blue, buyer amber, admin violet. Expose as `--accent-*` so the shell switches accent by role.
- Semantic: `--success`, `--warning`, `--danger`, `--info`, each with `bg`, `fg`, `border`. Statuses (Shortage, Balanced, Oversupply, Severe Glut, alerts) use these and also an icon or text label; never color alone.
- Neutrals: slate scale, plus `--surface`, `--surface-muted`, `--border`, `--ring`, `--text`, `--text-muted`.
- Radius: one scale (`--radius-sm/md/lg`), cards `lg`.
- Spacing: 4px base. Page padding `p-4 sm:p-6`. Section gap `space-y-6`.
- Type scale: page title `text-2xl font-semibold`, section `text-lg font-semibold`, body `text-sm`, caption `text-xs`. Sinhala and Tamil need roughly 1.1–1.2× line-height compared to Latin, so set `leading-relaxed` on body text for those languages.
- Touch targets ≥ 44px on touch devices (already partly in CSS; apply to all interactive elements).
- Contrast: WCAG AA (4.5:1 body text). Check `text-slate-400` on white (fails for body text) and `text-2xs` usage.
- Dark mode: not required. Skip unless you want it.

### Component primitives to build in `components/ui/` (Phase 2) and then use everywhere

`Button` (variants, loading state), `Card`, `StatCard`, `Badge`/`StatusPill`, `Field` + `Input`/`Select`/`Textarea`/`Checkbox` (label, hint, error), `Tabs`, `Modal` and `Drawer` (focus trap, Esc to close), `ConfirmDialog`, `Toast` (aria-live), `EmptyState`, `ErrorState` (with retry), `Skeleton`, `PageHeader` (title, description, actions), `DataTable` (collapses to cards below `md`), `ChartCard` (shared Recharts colors, tooltip, axis formatting, accessible title/summary), `Pagination`, `LanguageSwitcher`, `NotificationBell` (unread count).

### Portal shell

Keep `PortalShell`, but: real user from session, real sign out, translated nav, notification bell with unread count, "More" in the mobile bottom nav, skip-to-content link, `aria-current="page"` on the active link, active state for nested routes (use `startsWith` for non-index routes).

### Per-page checklist (apply to all 30+ pages)

- Header uses `PageHeader`; layout works at 360, 390, 768, 1280 px widths; no horizontal scroll (tables become cards on mobile).
- Loading skeleton, empty state, error state with retry, success toast after saves.
- Forms: labels, inline validation messages from Zod, disabled-while-submitting buttons.
- Charts: consistent palette, units on axes (MT, LKR), readable on 360px, text alternative.
- Maps (Leaflet): fixed container height, `dynamic(..., { ssr: false })`, no content overlap with the shell, keyboard-reachable controls where possible.
- All text from i18n; numbers and dates formatted with `Intl` using `en-LK`, `si-LK`, `ta-LK`.
- Every dataset on screen shows its source and "as of" time.

If your Antigravity version has a browser/preview tool, have it screenshot every route at the four widths in each language and fix what it finds. Otherwise run `npm run dev` and check manually.

---

## 6. Phases

Each phase: **Goal → Tasks → Done when.** Do them in order.

### Phase 0 — Baseline and hygiene

Tasks
- Create a git branch. Upgrade `next` and `eslint-config-next` to the latest patched release of the 14.x line (14.2.25 or later fixes CVE-2025-29927), or to a current supported major if you prefer; run `npm audit` and fix what is reasonable. Keep React/Next versions compatible.
- Add scripts: `typecheck`, `test`, `test:e2e`, `seed`, `seed:demo`.
- Replace `.env.example` with a correct one: local Mongo URI, `JWT_SECRET` (min 32 random chars, no default), `GEMINI_API_KEY`, `GEMINI_MODEL`, `N8N_WEBHOOK_SECRET` (no default), `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_DEMO_MODE`, `SEED_DEMO`. Make the app fail fast at startup if a required secret is missing in production.
- Add `import "server-only"` to server modules once they move (Phase 1).
- Remove the build-time dependency on Google Fonts failing the whole build offline if you deploy in restricted networks (optional: self-host fonts).

Done when: `npm ci && npm run typecheck && npm run lint && npm run build` pass; `npm audit` shows no critical/high issues you can fix.

### Phase 1 — Data foundation

Tasks
- Create `lib/server/db.ts` (cached connection; throws a clear error if `MONGODB_URI` is missing; no silent fallback).
- Implement all models from section 3 with Zod schemas in `lib/shared/schemas`. Reuse the existing `User` and `Farm` models where they fit (note: `Farm.activeCrops` becomes the separate `Cultivation` collection).
- Move data from `sriLankaDistricts.ts`, `sriLankaCrops.ts`, `demoFarms.ts`, `demoMarketPrices.ts`, `demoDiseaseKnowledge.ts` into the seed script. Mark seeded records `source: "demo"`.
- Rewrite `scripts/seed.ts` so it really inserts, is **idempotent** (upsert by natural key), and reports real counts. Demo users are created only with `SEED_DEMO=true`, with bcrypt-hashed passwords.
- Create repository modules (`farmRepo`, `cultivationRepo`, …) so route handlers stay thin.
- Fix market naming: add a `Market` table with a short code; the API accepts code or full name. Add the missing Kandy (and Meegoda if you want to match the README) markets and enough price history for the charts.

Done when: `npm run seed` twice in a row yields identical counts; a Mongo shell/Compass shows the collections populated; a unit test confirms the seed is idempotent.

### Phase 2 — Design system and shell

Tasks
- Implement tokens, fonts (Inter + Noto Sans Sinhala + Noto Sans Tamil), and the `components/ui/*` primitives from section 5.
- Remove `maximumScale`. Fix undefined CSS variables.
- Refactor `PortalShell` as described. Gate `QuickRoleSwitcher` behind `NEXT_PUBLIC_DEMO_MODE`.
- Build a hidden `/dev/ui` page (dev only) showing every primitive in every state, in all three languages.

Done when: `/dev/ui` renders all primitives with no console errors; Sinhala and Tamil sample text renders in Noto fonts; keyboard tab order works through the shell; Lighthouse accessibility ≥ 95 on `/login` and `/dev/ui`.

### Phase 3 — Authentication and authorization

Tasks
- `POST /api/auth/login`: look up user in DB, verify bcrypt hash, reject wrong password and inactive users, **ignore any client-supplied role**, set the session cookie, return the user and redirect URL. Same error message for unknown email and wrong password. Add basic rate limiting per IP + email.
- `POST /api/auth/logout`, `GET /api/auth/me`.
- `middleware.ts`: redirect unauthenticated users to `/login?next=…`; redirect users to their own portal if they visit another role's portal. Use `jose` for verification.
- **Also** enforce the role in each route handler and in each portal's server layout (`requireRole()` helper). Do not rely on middleware alone.
- Login page: remove the "select role to auto-fill password" behavior outside demo mode; add validation messages, show/hide password, a loading state, translated text. Optional: farmer self-registration with phone/email and district.
- `PortalShell` reads the real user from `/api/auth/me`; Sign out works.

Done when: wrong password → 401; farmer cookie requesting `/admin` → redirected; `curl` to every protected API without a cookie → 401; farmer calling an admin API → 403; sending header `x-middleware-subrequest` does not bypass anything (handlers still check).

### Phase 4 — Farmer modules wired to the backend

Tasks
- Move `weatherService`, `geminiAgriculturalService`, `cropSuitabilityEngine` usage behind API routes; delete direct imports from client components.
- **My Farm:** load and save the real farm (create if none). Location picker stores GeoJSON; district change updates agro-zone/elevation defaults but allows manual override.
- **Cultivations:** CRUD against `Cultivation`; status progression; expected yield calculated from crop data and acreage; validation (planted date before harvest date; acres ≤ farm acres minus other active plots).
- **Crop Recommendations:** prefill from the saved farm; call `/api/crop-recommendation`; show the factor breakdown; "Start cultivation" button creates a `Cultivation` from a recommendation.
- **Weather:** call `/api/weather` (cached in `WeatherCache`, 30 minutes); when Open-Meteo fails show a visible "offline estimate" badge, not fake data presented as live. Expand the weather-code map (current map only covers a handful of codes, so many conditions show as "Partly Cloudy").
- **Market prices & transport:** read from `MarketPrice`; the estimator takes origin district and market from the DB (the current UI offers markets with no data).
- **Dashboard (`/farmer`):** real aggregates for the logged-in farmer.

Done when: create a farm, add two cultivations, refresh and log out/in: data is still there; the dashboard numbers match the cultivation list; weather page works with the network on and shows the offline badge with the network off.

### Phase 5 — Marketplace loop

Tasks
- Farmer Harvest: publish a listing from a cultivation (quantity ≤ remaining), edit, withdraw.
- Buyer Marketplace: search/filter against the API (crop, district, grade, date), send `Offer`.
- Buyer Requirements: create/close; farmer **Buyers** page lists them with match score by crop and district.
- Offers and orders: accept / reject / counter flow, with status transitions enforced server-side; accepting creates an `Order`, reduces listing quantity, and updates the cultivation.
- Buyer Orders and a farmer Orders view read from `Order` (remove the hard-coded `ORDERS`).
- Every state change creates a `Notification` for the other party.

Done when: scenario B in section 7 passes end to end with two browser sessions (farmer and buyer).

### Phase 6 — Notifications and n8n

Tasks
- `NotificationBell` + `/farmer/notifications` read from the API with unread counts, mark read/unread, delete (soft) and filters by type.
- Central `notify()` service used by every flow in section 4.
- n8n webhook: **require** the secret header (reject if missing or wrong; no default secret in code), validate payload, create `Notification` records for the targeted audience, return the number of recipients. Add an `n8n/` folder with exported example workflows (weather alert cron, oversupply broadcast, harvest matching) and setup notes. Outbound calls to n8n (e.g., on oversupply) use `N8N_WEBHOOK_URL`, with a timeout and failure logging that never blocks the user's request.
- Optional channels (SMS/WhatsApp/email) are n8n's job; the app only stores and exposes notifications.

Done when: POST to the webhook without the secret → 401; with it → notifications appear for the targeted farmers; notification counts update after a refresh.

### Phase 7 — Government and admin from real data

Tasks
- Rewrite `demandForecastingEngine` to read `Crop`, `Cultivation` aggregates, `MarketPrice` and a documented baseline table (per crop supply/demand baseline stored in DB with `source`/`asOf`; admin-editable). Replace the hard-coded per-crop `if` chain. Keep outputs deterministic (no `Math.random`). Show registered vs baseline supply separately.
- Government pages (Overview, Demand Forecasting, Production, Climate, Disease Surveillance, Food Waste, Reports) read from the API. Surveillance clusters computed from `DiseaseReport`; climate watches from `WeatherCache`; food waste from glut crops and unsold listings; Reports/Directives persisted and fanned out as notifications. CSV export for tables.
- Admin: Datasets page does real create/edit/deactivate for crops, districts, markets; CSV import for market prices (validate, preview, then commit); Users page: create, deactivate, reset password, change role (audit logged); Console shows real health checks.

Done when: scenario A and scenario C in section 7 pass; editing a crop's duration in Admin changes its recommendation output; a directive published by the officer appears in a farmer's notifications.

### Phase 8 — AI disease detection (Gemini)

Tasks
- Replace `@google/generative-ai` with `@google/genai`; read the model from `GEMINI_MODEL`; verify the current model name in the Gemini docs; use structured JSON output (response schema) instead of stripping code fences.
- Server-only. Client resizes images (e.g., max 1280 px, JPEG, ≤ ~1.5 MB) before upload; server validates MIME type and size (Vercel serverless request bodies are limited to about 4.5 MB). Rate limit per user.
- Cross-check: map the AI disease name to the verified knowledge base; **treatments come from the knowledge base**, AI free-text treatments are shown only as "AI notes" if at all. Never show chemical doses that are not in the verified KB.
- Confidence handling: below a threshold show "uncertain, visit your Agrarian Service Centre"; the current code forces 50–99 and defaults to 88, which overstates certainty.
- Save each result as a `DiseaseReport` (with district and crop). Clearly label offline-KB mode vs AI mode in the UI.
- Sinhala/Tamil disease names: use the verified KB names. Do not rely on the model to translate disease names.
- Add an "AI analysis failed" error state with a retry button.

Done when: with a valid key, a leaf photo returns a structured diagnosis labelled "AI"; with no key or a failure, it returns the KB result labelled "Offline"; a report row exists in the DB and shows up in government surveillance.

### Phase 9 — Internationalization (English, Sinhala, Tamil)

Tasks
- Expand the dictionary to every screen (namespaces per portal). Replace all hard-coded strings in components, including nav items, buttons, table headers, empty/error states, validation messages, and chart labels.
- Persist language in the user profile (and cookie for logged-out pages); set `<html lang>` dynamically (currently always `en`).
- Format dates/numbers/currency with `Intl`.
- Translation quality: machine drafts are fine as a start, but **have native speakers review Sinhala and Tamil**, especially anything about pesticides, dosage, safety, or deadlines.
- Add a test that fails if any key exists in `en` but is missing in `si` or `ta`.

Done when: switching to Sinhala or Tamil changes every visible string on every route; the key-parity test passes; no text overflows at 360px in the longest language.

### Phase 10 — Design polish pass

Tasks
- Go through the per-page checklist in section 5 for every route, in all three languages at 360 / 390 / 768 / 1280.
- Landing page: keep the three live demos but make them call the real public (rate-limited) APIs; add "Sign in" and "Register" calls to action; include data-source labels.
- Fix mobile navigation (More menu), map sizing, chart readability, and consistent empty/error states.

Done when: no route has horizontal scroll at 360px; Lighthouse accessibility ≥ 95 and performance ≥ 80 (mobile) on the landing page and farmer dashboard; screenshots of each route reviewed.

### Phase 11 — QA, tests, deployment

Tasks
- Unit tests (Vitest): suitability engine, forecasting, price/transport, notification fan-out, status transitions, i18n parity.
- Integration tests with `mongodb-memory-server` for the API routes and role checks.
- E2E tests (Playwright) for scenarios A–E in section 7.
- Security pass: input validation everywhere, secure cookies, rate limits on login and AI routes, no secrets in client bundles (`grep` the built `.next/static` for key names), CORS not wildcard, dependency audit, security headers (CSP, `X-Content-Type-Options`, `Referrer-Policy`).
- Deployment: Vercel or any Node host + MongoDB Atlas; set env vars; run the seed once (without `SEED_DEMO` in production); create the first admin through a one-time CLI script rather than a shipped default password; set up a daily n8n cron for weather alerts.
- Update README and USER_MANUAL to match reality (remove claims that are not true yet, e.g. "live HARTI prices").

Done when: CI runs typecheck, lint, tests, and build green; E2E suite green against a fresh seeded database; production deployment smoke-tested.

---

## 7. End-to-end acceptance scenarios

Run these by hand and automate them in Playwright.

- **A. Glut loop.** Log in as farmer (Nuwara Eliya). Add a 5-acre carrot cultivation. Open government Demand Forecasting as officer: carrot registered supply increased, status moved toward Oversupply (given the baseline). Back as farmer: Crop Recommendations lowers the carrot score and shows an alternative; a notification exists.
- **B. Marketplace.** Farmer publishes a harvest listing of 2,000 kg. Buyer finds it with filters, sends an offer. Farmer sees a notification, accepts. An order exists for both; listing quantity dropped to 0 or reduced; the cultivation shows contracted.
- **C. Disease surveillance.** Three farmers (or one test script) submit blast diagnoses for the same district. Government Surveillance shows a cluster. Officer broadcasts an advisory. Farmers in that district receive it.
- **D. Weather.** Weather page loads for each of the 25 districts; an alert rule fires for a district with seeded or mocked heavy rain; government Climate lists it; farmer notification created via the n8n webhook.
- **E. Access control.** Each role tries every other role's pages and APIs: all denied. Logged-out user hits any portal URL: redirected to login. Admin creates a user, deactivates them, and that user can no longer log in.

---

## 8. Things I could not verify (check them yourself)

- Live Gemini calls, live Open-Meteo calls, and MongoDB behavior (my sandbox had no internet or database).
- How the UI actually looks and behaves on devices (I read the code, I did not render it).
- Current Gemini model names and quotas: confirm at https://ai.google.dev/gemini-api/docs/models on the day you build.
- Whether HARTI or another body offers a machine-readable price feed. Until you confirm one, treat prices as CSV imports with a visible source and date.
- Antigravity's exact UI and rules-file location.

---

## 9. Quick start for the finished project

```bash
cp .env.example .env.local        # fill in values
docker run -d -p 27017:27017 --name agri-mongo mongo:7   # or use Atlas
npm ci
SEED_DEMO=true npm run seed       # dev only
npm run dev                       # http://localhost:3000
npm run test && npm run test:e2e
```
