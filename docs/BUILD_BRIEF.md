AGRISMART SRI LANKA - MASTER BUILD PROMPT (SINGLE, SELF-CONTAINED)

> Historical planning snapshot. Its n8n workflow plan is obsolete; the n8n integration and workflow files have been removed from the current project.

You are a senior full-stack engineer working in the repo "Agri-Smart-Srilanka" (Next.js 14 App Router, TypeScript strict, Tailwind, Mongoose, Zod, Recharts, Leaflet, framer-motion). Your job is to turn this front-end demo into a complete, working, integrated, persistent platform with real sourced data, working predictions, working disease risk and trends, and a consistent, polished design.

HOW TO WORK (READ FIRST)
1. Before writing any code, save this entire brief verbatim into the repo as docs/BUILD_BRIEF.md so it persists across sessions. Also create AGENTS.md in the repo root containing the section "PROJECT RULES" below.
2. Reply with a short confirmation: for each of the 11 audit findings in section A, list the files you will change. Note any deviation you propose and why. Then wait for my go-ahead.
3. Execute ONE phase at a time (Phase 0 to Phase 12). After each phase, run the checks listed in that phase and send the report described in the "REPORT FORMAT" section. Stop and wait for my approval before the next phase. Commit after each phase on its own branch.
4. Never claim something works unless you ran it. If something cannot be run or verified in your environment (internet, database, API keys), say so plainly instead of guessing.

======================================================================
A. AUDIT OF THE CURRENT PROJECT (VERIFIED FACTS)
======================================================================
The project typechecks cleanly and builds (35 routes). These problems were verified by reading the code and calling the API routes:

1. Login accepts any password and ignores the role. The "token" is a fake string, nothing is stored, no cookie or session exists.
2. No route protection: /admin/users returns 200 without logging in. There is no middleware.ts.
3. The UI does not use the backend. Only /login calls an API route. The other six API routes are never called by any page. Pages import services and engines directly into client components.
4. Gemini cannot run from the UI: geminiAgriculturalService is imported into client components where process.env.GEMINI_API_KEY is unavailable, so the offline fallback is always used. Even on the server, the hard-coded model gemini-1.5-flash now returns 404, and @google/generative-ai is the deprecated SDK (replacement: @google/genai). Current model names must be checked at https://ai.google.dev/gemini-api/docs/models.
5. No persistence: the User and Farm Mongoose models exist but connectToDatabase() is never called. scripts/seed.mjs only prints "Seeded..." messages and inserts nothing. All saves (farm profile, add plot, publish harvest, post requirement, publish directive, offers) change component state and vanish on refresh.
6. Modules are not connected: national supply and demand are hard-coded per crop (baseDemandMT, baseSupplyMT in demandForecastingEngine.ts). Farmer cultivations do not feed supply. Disease diagnoses do not feed surveillance. Harvest listings do not create orders. Notifications, orders, food-waste, climate alerts and surveillance clusters are constants inside page files.
7. The n8n webhook (/api/webhooks/n8n) is unauthenticated: the secret is only checked if a header is sent, the code falls back to a hard-coded default secret, and it only returns a log string; nothing is stored or dispatched.
8. The market prices API filter is broken: ?market=Dambulla returns 0 rows because stored names are full names such as "Dambulla Dedicated Economic Centre". The UI offers "Kandy Wholesale Market" but no data exists for it. Only 12 price rows exist.
9. The language switch does nothing for most text: translations.ts has EN/SI/TA but no component reads "t". Inter is loaded with the latin subset only, so Sinhala and Tamil render in random fallback fonts. The html lang attribute is always "en".
10. Next.js 14.2.15 is vulnerable to CVE-2025-29927 (authorization bypass when auth lives in middleware); fixed in 14.2.25 and later. Run npm audit for newer advisories.
11. .env.example contains a fake Atlas URI and default secrets; jsonwebtoken is installed but unused (and does not run in the Edge middleware runtime).

DATA HONESTY ISSUE: the README and UI present prices as "HARTI live" and demand as "national forecast", but all of it is hand-written demo data. Every dataset must carry a source and as-of date, and the UI must show a "Demo data" or "Source / last updated" badge until real data replaces it.

DESIGN PROBLEMS SEEN IN THE CODE (not yet checked visually):
- tailwind.config.ts references CSS variables --border and --ring that are never defined; colors are hard-coded hex; there are no real design tokens.
- Inter latin subset only: Sinhala and Tamil need Noto Sans Sinhala and Noto Sans Tamil.
- Viewport sets maximumScale 1, which blocks pinch zoom (accessibility problem). Remove it.
- Mobile bottom nav shows only the first 4 of 10 farmer items with no "More" entry.
- Sidebar "Back to Home" uses a logout icon but is not a logout.
- QuickRoleSwitcher floats over content and the mobile bottom nav, and becomes a privilege shortcut once real auth exists.
- Nav labels, page titles and language labels in the shell are English only.
- No shared components: every page re-implements tables, empty states, modals and success banners.

======================================================================
B. PROJECT RULES (save as AGENTS.md)
======================================================================
- Stack: Next.js App Router, TypeScript strict, Tailwind, MongoDB with Mongoose, Zod. Do not switch frameworks.
- Never hard-code business data inside page components. Pages call API routes (or server components calling the data layer). Constants are allowed only in seed files and lookup tables.
- Server-only code (Mongoose, Gemini, env secrets, bcrypt, ETL, models) must never be imported from a "use client" file. Use import "server-only" in those modules.
- Every API route: validate input with Zod, check the session and role, return { success, data | error }, never leak stack traces.
- Authorization is enforced in BOTH middleware and each route handler or server layout (defense in depth).
- Every list or detail view implements loading, empty, error and success states.
- Every user-visible string goes through the i18n dictionary (en, si, ta). No hard-coded English in components.
- Never invent a number. No made-up prices, yields, areas, durations, chemical names, doses or disease facts. If you cannot find a verified source, store null with verified=false, show "Unverified" in the UI, and list it in your report.
- Every stored dataset record carries source, sourceUrl, retrievedAt and asOfDate.
- Do not invent agronomic or chemical advice. Treatment advice comes from the verified knowledge base citing Sri Lanka Department of Agriculture material. AI output is advisory and labelled.
- For Gemini: use the current @google/genai SDK and a model name read from the GEMINI_MODEL environment variable. Look up current names at https://ai.google.dev/gemini-api/docs/models. Never use gemini-1.5-*.
- Before declaring any task done: run npx tsc --noEmit, npm run lint, npm run build, and the phase checks. Report what you actually ran.
- Small commits, one phase per branch.

======================================================================
C. TARGET ARCHITECTURE AND DECISIONS
======================================================================
Folder layout:
- src/app: thin pages plus app/api route handlers
- src/components/ui: design-system primitives
- src/components/shared, landing, maps
- src/lib/server: "server-only" db, models, repositories, services (weather, gemini, forecasting), auth, n8n
- src/lib/shared: zod schemas, types, constants, i18n dictionary, formatters
- src/lib/client: fetch helpers, hooks (SWR or TanStack Query)
- src/middleware.ts: coarse auth and role gate
- scripts/seed.ts: real, idempotent seeding
- tests/: vitest (unit and integration) and playwright (e2e)
- data-pipeline/: Python 3.11+ ETL, parsing, validation, forecasting, disease risk (see Phase 12)

Decisions (change only with a stated reason):
- The database is REQUIRED for real mode. Use local MongoDB (mongodb://localhost:27017/agrismart, Docker is fine) or a free Atlas cluster. Remove the silent "no DB, pretend it works" fallback for writes. Keep graceful fallback only for external services (weather, Gemini) and label it visibly in the UI when active.
- Auth: email plus password, bcrypt hashes, session in a signed httpOnly, SameSite=Lax, Secure (in production) cookie using the jose library (Edge compatible). Roles: farmer, government, buyer, admin.
- Client data fetching: one library (SWR or TanStack Query) for caching, revalidation and optimistic updates.
- Demo mode: SEED_DEMO=true creates four demo accounts with hashed passwords (farmer@agrismart.lk, officer@agrismart.lk, buyer@agrismart.lk, admin@agrismart.lk). NEXT_PUBLIC_DEMO_MODE=true shows the persona switcher. Both are off in production.

DATA MODEL (Mongoose collections)
- User: email, passwordHash, role, name, phone, district, organization, language, active
- Farm: ownerId, name, districtId, dsDivision, agroZone, elevationM, location (GeoJSON Point), landSizeAcres, soilType, soilPh, waterSource, landType
- Cultivation: farmId, ownerId, cropId, acres, plantedDate, expectedHarvestDate, expectedYieldKg, status
- HarvestListing: cultivationId, ownerId, cropId, quantityKg, expectedDate, askingPricePerKg, grade, status
- BuyerRequirement: buyerId, cropId, targetQuantityKg, deadline, preferredDistricts, maxPricePerKg, quality, status
- Offer: listingId or requirementId, fromUserId, toUserId, quantityKg, pricePerKg, message, status (pending, accepted, rejected, withdrawn)
- Order: offerId, buyerId, farmerId, cropId, quantityKg, pricePerKg, deliveryDate, status
- DiseaseReport: userId, farmId, districtId, cropId, diseaseName, pathogenType, screeningScore (provisional operational score), source (ai or kb), createdAt
- Notification: audience {userId, role, districtIds}, type, severity, title, body, link, readBy[], createdAt
- Directive: authorId, title, body, targetDistricts, targetRoles, validUntil
- Market: id, code, name, districtId, coordinates, aliases
- MarketPrice: marketId, cropId, date, priceType (wholesale, retail, model_estimate), valueLKRPerKg, source, asOf
- District and Crop: move the existing sriLankaDistricts.ts and sriLankaCrops.ts data into the database; admin can edit
- WeatherCache: districtId, fetchedAt, payload
- AuditLog: actorId, action, entity, entityId, at
- Phase 12 adds: DataSource, RawDocument, IngestRun, QuarantineRow, Forecast, DiseaseRule, ProductionStat, DemandBaseline, Climatology
Indexes: Farm.location 2dsphere; Cultivation(cropId, expectedHarvestDate); DiseaseReport(districtId, createdAt); Notification(audience.userId, createdAt); MarketPrice(cropId, marketId, date).

API SURFACE
- /api/auth/login, /logout, /me: POST, POST, GET (public, public, any logged in)
- /api/farms and /api/farms/[id]: GET, POST, PATCH (farmer own; gov and admin read)
- /api/cultivations and /[id]: GET, POST, PATCH, DELETE (farmer own)
- /api/crop-recommendation: POST (farmer; public demo rate limited)
- /api/weather?district=: GET (any logged in)
- /api/disease-detection: POST (farmer, rate limited)
- /api/disease-reports: GET (aggregated for gov), POST (farmer)
- /api/market-prices and /api/transport-estimate: GET (any logged in)
- /api/harvest-listings and /api/buyer-requirements: GET, POST, PATCH (farmer or buyer)
- /api/offers and /api/orders: GET, POST, PATCH (farmer, buyer)
- /api/forecast/national, /api/forecast/crop/[id], /api/forecast/prices: GET (gov, admin; summary for farmer)
- /api/notifications and /read: GET, POST, PATCH (own)
- /api/directives: GET, POST (gov writes)
- /api/admin/users, /datasets, /health, /quarantine: GET, POST, PATCH (admin)
- /api/webhooks/n8n: POST (secret header REQUIRED)

======================================================================
D. INTEGRATION MAP (HOW MODULES MUST TALK TO EACH OTHER)
======================================================================
1. Farm profile drives everything: a saved farm gives default inputs for Crop Recommendations, the district for Weather, a pin on the government map, and the district for notifications.
2. Glut loop: farmer adds a cultivation, forecasting aggregates expected harvest per crop and district by month and adds it to a documented baseline, status becomes Shortage, Balanced or Oversupply, the recommendation engine's "National Demand and Economics" factor reads that status and suggests alternatives, and if status crosses the oversupply threshold a Notification is created and n8n workflow B fires.
3. Harvest to marketplace to order: farmer publishes a listing from a cultivation, buyers see it, buyer sends an Offer, farmer is notified, farmer accepts, an Order is created, listing quantity is reduced, the cultivation is marked partly or fully contracted, both portals show the order, and the government food-waste view counts unsold or glut volume.
4. Buyer requirement to farmer match: buyer posts a requirement, farmers with that crop in preferred districts get a notification (workflow D) and see it under Buyers, farmer submits an offer, same path as flow 3.
5. Disease to surveillance to broadcast: farmer diagnosis saves a DiseaseReport, government surveillance aggregates by district and disease over a rolling window, a cluster appears when reports reach a configurable threshold, the officer sends a broadcast Directive, farmers in affected districts get a notification (workflow C).
6. Weather to alerts: weather service caches Open-Meteo per district, alert rules produce flood, drought and heat watches, government climate page lists active watches, scheduled n8n workflow A creates notifications for farmers in affected districts, and the farmer weather page shows a harvest advisory tied to active cultivation stages.
7. Prices: market price data (imported by pipelines or admin CSV upload) lives in one MarketPrice table read by the farmer bulletin, transport estimator, buyer reference prices and the forecast price trend.
8. Directives: officer publishes a directive, it is stored and fanned out as notifications to target districts and roles.
9. Admin: admin edits crops, districts and markets (engines read from the database so edits take effect), manages users (create, deactivate, reset password, audit logged), and /api/admin/health really pings MongoDB, Gemini, Open-Meteo and n8n.
Forecast honesty rule: show "registered supply" (from users' cultivations) and "baseline estimate" as separate numbers with sources; never blend them into one invented total.

======================================================================
E. DESIGN SYSTEM AND UI REQUIREMENTS
======================================================================
Keep the clean slate and emerald look, Inter font, bordered white cards, sticky sidebar and mobile bottom nav. Role accents stay: farmer emerald, government blue, buyer amber, admin violet.

Tokens (define once in globals.css, map in tailwind.config.ts):
- Brand: emerald scale (keep #059669 as 600). Expose --accent-* so the shell switches accent by role.
- Semantic: --success, --warning, --danger, --info, each with bg, fg and border. Statuses (Shortage, Balanced, Oversupply, Severe Glut, alerts) use these plus an icon or text label; never color alone.
- Neutrals: slate scale plus --surface, --surface-muted, --border, --ring, --text, --text-muted.
- Radius scale (sm, md, lg); cards use lg. Spacing 4px base. Page padding p-4 sm:p-6; section gap space-y-6.
- Type scale: page title text-2xl semibold, section text-lg semibold, body text-sm, caption text-xs. Sinhala and Tamil body text uses leading-relaxed.
- Fonts: Inter plus Noto Sans Sinhala plus Noto Sans Tamil via next/font/google (sinhala and tamil subsets), all in the font stack.
- Touch targets at least 44px on touch devices. Contrast at least WCAG AA (text-slate-400 on white fails for body text). Dark mode is not required.

Primitives to build in components/ui: Button (variants, loading), Card, StatCard, Badge and StatusPill, Field with Input, Select, Textarea, Checkbox (label, hint, error), Tabs, Modal and Drawer (focus trap, Esc closes), ConfirmDialog, Toast (aria-live), EmptyState, ErrorState (with retry), Skeleton, PageHeader, DataTable (collapses to cards below md), ChartCard (shared Recharts colors, tooltips, axis formats, accessible title), Pagination, LanguageSwitcher, NotificationBell (unread count), SourceBadge (source and as-of date), ConfidenceBadge (backtest-based).

Portal shell: keep PortalShell but use the real user from the session, a real Sign out, translated nav, notification bell with unread count, a "More" item in the mobile bottom nav, skip-to-content link, aria-current on the active link, nested-route active state, and QuickRoleSwitcher only when NEXT_PUBLIC_DEMO_MODE=true. Remove maximumScale.

Per-page checklist for every route:
- PageHeader; layout works at 360, 390, 768 and 1280 px; no horizontal scroll (tables become cards on mobile).
- Loading skeleton, empty state, error state with retry, success toast after saves.
- Forms: labels, inline validation messages from Zod, disabled while submitting.
- Charts: consistent palette, units on axes (MT, LKR), readable at 360px, text alternative.
- Maps (Leaflet): fixed container height, dynamic import with ssr false, no overlap with the shell.
- All text from i18n; numbers and dates formatted with Intl (en-LK, si-LK, ta-LK).
- Every dataset on screen shows its source and "as of" time.
If your tool has a browser or preview, screenshot every route at the four widths in each language and fix what you find; otherwise run npm run dev and check manually.

======================================================================
F. PHASES (execute in order, one at a time)
======================================================================

PHASE 0 - BASELINE AND HYGIENE
Tasks:
- Create a git branch. Upgrade next and eslint-config-next to the latest patched 14.x (14.2.25 or later fixes CVE-2025-29927) or to a current supported major; run npm audit and fix what is reasonable.
- Add scripts: typecheck, test, test:e2e, seed, seed:demo.
- Replace .env.example with a correct one: local Mongo URI, JWT_SECRET (min 32 random chars, no default), GEMINI_API_KEY, GEMINI_MODEL, N8N_WEBHOOK_SECRET (no default), N8N_WEBHOOK_URL, NEXT_PUBLIC_APP_URL, NEXT_PUBLIC_DEMO_MODE, SEED_DEMO. Fail fast at startup in production if a required secret is missing.
- Optional: self-host fonts so the build does not fail in restricted networks.
Done when: npm ci, typecheck, lint and build pass; npm audit shows no fixable critical or high issues.

PHASE 1 - DATA FOUNDATION
Tasks:
- Create lib/server/db.ts (cached connection; clear error if MONGODB_URI is missing; no silent fallback).
- Implement all models from section C with Zod schemas in lib/shared/schemas. Reuse existing User and Farm models where they fit (Farm.activeCrops becomes the Cultivation collection).
- Move data from sriLankaDistricts.ts, sriLankaCrops.ts, demoFarms.ts, demoMarketPrices.ts and demoDiseaseKnowledge.ts into the seed script, marking records source "demo".
- Rewrite scripts/seed.ts so it really inserts, is idempotent (upsert by natural key), and reports real counts. Demo users only when SEED_DEMO=true, with bcrypt hashes.
- Create repository modules (farmRepo, cultivationRepo and so on) so route handlers stay thin.
- Fix market naming: Market table with code and aliases; the API accepts code or full name. Add Kandy (and Meegoda) markets and enough price history for charts.
Done when: running npm run seed twice gives identical counts; collections are populated; a unit test proves the seed is idempotent.

PHASE 2 - DESIGN SYSTEM AND SHELL
Tasks:
- Implement tokens, fonts and all primitives from section E. Remove maximumScale. Define the missing CSS variables.
- Refactor PortalShell as described. Gate QuickRoleSwitcher behind NEXT_PUBLIC_DEMO_MODE.
- Build a dev-only /dev/ui page showing every primitive in every state in all three languages.
Done when: /dev/ui renders without console errors; Sinhala and Tamil sample text uses Noto fonts; keyboard tab order works through the shell; Lighthouse accessibility is at least 95 on /login and /dev/ui.

PHASE 3 - AUTHENTICATION AND AUTHORIZATION
Tasks:
- POST /api/auth/login: look up the user in the database, verify the bcrypt hash, reject wrong password and inactive users, IGNORE any client-supplied role, set the session cookie, return user and redirect URL. Same error message for unknown email and wrong password. Rate limit per IP and email.
- POST /api/auth/logout and GET /api/auth/me.
- middleware.ts: redirect unauthenticated users to /login?next=...; redirect users to their own portal if they visit another role's portal. Verify with jose.
- ALSO enforce roles in each route handler and each portal server layout using a requireRole() helper. Never rely on middleware alone.
- Login page: remove the "select role to auto-fill password" behavior outside demo mode; add validation messages, show/hide password, loading state and translated text. Optional: farmer self-registration.
- PortalShell reads the real user from /api/auth/me; Sign out works.
Done when: wrong password gives 401; a farmer cookie requesting /admin is redirected; every protected API without a cookie gives 401; a farmer calling an admin API gives 403; sending the header x-middleware-subrequest bypasses nothing.

PHASE 4 - FARMER MODULES WIRED TO THE BACKEND
Tasks:
- Move weatherService, geminiAgriculturalService and cropSuitabilityEngine usage behind API routes; delete direct imports from client components.
- My Farm: load and save the real farm (create if none). Location picker stores GeoJSON; changing district updates agro-zone and elevation defaults but allows manual override.
- Cultivations: full CRUD; status progression; expected yield computed from crop data and acreage; validation (planted date before harvest date; acres not exceeding farm acres minus other active plots).
- Crop Recommendations: prefill from the saved farm; call /api/crop-recommendation; show the factor breakdown; a "Start cultivation" button creates a Cultivation from a recommendation.
- Weather: call /api/weather (cached in WeatherCache for 30 minutes); when Open-Meteo fails show a visible "offline estimate" badge. Expand the weather-code map beyond the few codes it covers today.
- Market prices and transport: read from MarketPrice; origin district and market come from the database.
- Dashboard (/farmer): real aggregates for the logged-in farmer.
Done when: create a farm, add two cultivations, refresh, log out and in: data persists; dashboard numbers match the cultivation list; weather works online and shows the offline badge when offline.

PHASE 5 - MARKETPLACE LOOP
Tasks:
- Farmer Harvest: publish a listing from a cultivation (quantity not above remaining), edit, withdraw.
- Buyer Marketplace: search and filter via the API (crop, district, grade, date); send an Offer.
- Buyer Requirements: create and close; the farmer Buyers page lists them with a match score by crop and district.
- Offers and orders: accept, reject, counter flow with status transitions enforced server-side; accepting creates an Order, reduces listing quantity and updates the cultivation.
- Buyer Orders and a farmer Orders view read from Order (remove the hard-coded ORDERS constant).
- Every state change creates a Notification for the other party.
Done when: Scenario B in section G passes end to end with two browser sessions (farmer and buyer).

PHASE 6 - NOTIFICATIONS AND N8N
Tasks:
- NotificationBell and the farmer notifications page read from the API with unread counts, mark read or unread, soft delete, filter by type.
- Central notify() service used by every flow in section D.
- n8n webhook: REQUIRE the secret header (reject if missing or wrong; no default secret in code), validate the payload, create Notification records for the targeted audience, return the number of recipients. Add an n8n/ folder with exported example workflows (weather alert cron, oversupply broadcast, harvest matching) and setup notes. Outbound calls to n8n use N8N_WEBHOOK_URL with a timeout and failure logging that never blocks the user's request.
- Other channels (SMS, WhatsApp, email) are n8n's job; the app only stores and exposes notifications.
Done when: POST to the webhook without the secret gives 401; with it, notifications appear for targeted farmers; counts update after refresh.

PHASE 7 - GOVERNMENT AND ADMIN FROM REAL DATA
Tasks:
- Rewrite demandForecastingEngine to read Crop, Cultivation aggregates, MarketPrice and a documented baseline table (per-crop baseline supply and demand stored in the database with source and asOf, admin-editable). Replace the hard-coded per-crop if chain. Keep outputs deterministic (no Math.random). Show registered versus baseline supply separately.
- Government pages (Overview, Demand Forecasting, Production, Climate, Disease Surveillance, Food Waste, Reports) read from the API. Surveillance clusters come from DiseaseReport; climate watches from WeatherCache; food waste from glut crops and unsold listings; Reports and Directives are persisted and fanned out as notifications. CSV export for tables.
- Admin: Datasets page does real create, edit and deactivate for crops, districts and markets; CSV import for market prices (validate, preview, then commit); Users page supports create, deactivate, reset password and role change (audit logged); Console shows real health checks.
Done when: Scenarios A and C in section G pass; editing a crop's duration in Admin changes its recommendation output; a directive published by the officer appears in a farmer's notifications.

PHASE 8 - AI DISEASE DETECTION (GEMINI)
Tasks:
- Replace @google/generative-ai with @google/genai; read the model from GEMINI_MODEL; verify the current model name in the Gemini docs; use structured JSON output (response schema) instead of stripping code fences.
- Server-only. Client resizes images (for example max 1280 px, JPEG, about 1.5 MB or less) before upload; the server validates MIME type and size (serverless request bodies are limited to about 4.5 MB on Vercel). Rate limit per user.
- Cross-check: map the AI disease name to the verified knowledge base; treatments come from the knowledge base. AI free-text treatments appear only as "AI notes" if at all. Never show chemical doses that are not in the verified knowledge base.
- Confidence: below a threshold show "uncertain, visit your Agrarian Service Centre". The current code forces 50 to 99 and defaults to 88, which overstates certainty; remove that.
- Save each result as a DiseaseReport (with district and crop). Label offline knowledge-base mode versus AI mode clearly in the UI. Add an "AI analysis failed" error state with retry.
- Sinhala and Tamil disease names come from the verified knowledge base; do not rely on the model to translate disease names.
Done when: with a valid key a leaf photo returns a structured diagnosis labelled "AI"; with no key or on failure it returns the knowledge-base result labelled "Offline"; a report row exists in the database and shows up in government surveillance.

PHASE 9 - INTERNATIONALIZATION (ENGLISH, SINHALA, TAMIL)
Tasks:
- Expand the dictionary to every screen (namespaces per portal). Replace all hard-coded strings in components: nav items, buttons, table headers, empty and error states, validation messages, chart labels.
- Persist language in the user profile (and a cookie for logged-out pages); set html lang dynamically.
- Format dates, numbers and currency with Intl.
- Machine translation drafts are fine to start, but native Sinhala and Tamil speakers must review them, especially anything about pesticides, dosage, safety or deadlines.
- Add a test that fails if any key exists in en but is missing in si or ta.
Done when: switching language changes every visible string on every route; the key-parity test passes; no text overflows at 360px in the longest language.

PHASE 10 - DESIGN POLISH PASS
Tasks:
- Apply the per-page checklist from section E to every route, in all three languages at 360, 390, 768 and 1280 px.
- Landing page: keep the three live demos but make them call the real public (rate-limited) APIs; add Sign in and Register calls to action; include data-source labels.
- Fix mobile navigation (More menu), map sizing, chart readability and consistent empty and error states.
Done when: no route has horizontal scroll at 360px; Lighthouse accessibility is at least 95 and mobile performance at least 80 on the landing page and farmer dashboard.

PHASE 11 - QA, TESTS, DEPLOYMENT
Tasks:
- Unit tests (Vitest): suitability engine, forecasting, price and transport, notification fan-out, status transitions, i18n key parity.
- Integration tests with mongodb-memory-server for API routes and role checks.
- E2E tests (Playwright) for scenarios A to E in section G.
- Security pass: input validation everywhere, secure cookies, rate limits on login and AI routes, no secrets in client bundles (grep the built .next/static for key names), CORS not wildcard, dependency audit, security headers (CSP, X-Content-Type-Options, Referrer-Policy).
- Deployment: Vercel or any Node host plus MongoDB Atlas; set environment variables; run the seed once without SEED_DEMO in production; create the first admin through a one-time CLI script rather than a shipped default password.
- Update README and USER_MANUAL to match reality (remove claims that are not true, for example "live HARTI prices").
Done when: CI runs typecheck, lint, tests and build green; E2E suite is green against a fresh seeded database; a production deployment smoke test passes.

PHASE 12 - REAL DATA, FORECASTING, DISEASE RISK AND TRENDS
Objective: replace every hand-written demo dataset with sourced data, and make price forecasts, supply and demand forecasts, disease risk and disease trends compute from that data. Everything shown to a user carries its source and as-of date.

Non-negotiable rules for this phase:
1. Never invent a number (see the project rules). Unsourced values are stored as null with verified=false, shown as "Unverified", and listed in your report.
2. Provenance on everything: sourceId, sourceUrl, retrievedAt, asOfDate, a license or terms note, and a parserVersion if the record came from a file. Keep the raw downloaded file (or its hash and a copy under data/raw/) so any value can be traced back.
3. Respect the sources. Check robots.txt and terms of use before fetching. No scraping behind logins. Rate limit to at most 1 request per second per host, send an honest User-Agent, cache downloads, never re-download unchanged files. If a source forbids automated access, mark it "manual import" and build an admin CSV or PDF upload tool instead.
4. Use only URLs you actually opened or that a search returned. Do not construct URLs by guesswork. For CBSL daily reports the filename pattern price_report_YYYYMMDD_e.pdf under https://www.cbsl.gov.lk/sites/default/files/cbslweb_documents/statistics/pricerpt/ is confirmed for some dates (2017, 2018 and up to October 2026); handle 404s (weekends, holidays, missing days) without failing the run.
5. Validate before insert. Quarantine rows that fail checks: unit not Rs/kg after normalization, price outside a plausible per-crop range based on that crop's own history (for example more than 5 times the median of the last 90 days), unknown crop or market names, duplicate (market, crop, date, priceType). Quarantined rows go to a review table the admin can approve or reject in the UI. Silent failures are not acceptable.
6. Models must be honest. Every forecast shows the method, training window, backtest error (MAPE or sMAPE) versus a seasonal-naive baseline, and a prediction interval. If the model does not beat the baseline, serve the baseline and say so. If a series has fewer than 24 monthly points (or 90 daily points for daily models), do not forecast; show "Not enough data".
7. Disease output is advisory. Chemical recommendations come only from Sri Lanka Department of Agriculture material you can cite, only for products and rates listed there. If you cannot cite it, show no chemical advice and tell the farmer to visit the Agrarian Service Centre.
8. Server-only code (ETL, models, Gemini, database) never ships in client bundles.
9. Keep existing UI and API contracts working; change data sources behind them and extend the UI (badges, charts, empty states) using components/ui primitives, in en, si and ta.

Known sources (verified to exist in November 2026):
- Central Bank of Sri Lanka Daily Price Report: daily wholesale and retail prices for rice, vegetables, fruit and fish at Pettah, Dambulla, Narahenpita, Marandagahamula, Peliyagoda and Negombo; PDF; layout changed across years so the parser must handle several layouts.
- HARTI (Hector Kobbekaduwa Agrarian Research and Training Institute) price bulletins: wholesale prices for rice and other field crops, PDF format (reported by an IFPRI source list; HARTI's own site was not opened, so find the current publication page by search).
- WFP "Sri Lanka - Food Prices" dataset on HDX (data.humdata.org/dataset/wfp-food-prices-for-sri-lanka): monthly market prices from 2004 compiled from HARTI, DCS and CBSL; CSV; check the actual last date in the file.
- World Bank Real Time Food Prices, Sri Lanka (microdata.worldbank.org/catalog/6169): monthly price ESTIMATES for 43 markets from 2007 to August 2026; CSV; modelled, not observed, so label them as estimates and use only for cross-checking and gap filling.
- Department of Census and Statistics (statistics.gov.lk, microdata at nada.statistics.gov.lk): agricultural statistics, retail prices, CPI; terms vary by dataset.
Not yet verified (check each before use): Department of Agriculture crop and disease publications, Department of Meteorology data access, FAOSTAT coverage for Sri Lanka, NRMC agro-ecological zone data, and the licence terms of every source. Open-Meteo's free tier is believed to be non-commercial only; confirm before launch.
Important limit: no verified public national crop-disease incidence dataset for Sri Lanka has been found. "Disease prediction" therefore means a weather-driven risk index based on documented disease conditions plus trends from reports submitted by this app's own users. Never present it as a measured national outbreak forecast.

Architecture: create data-pipeline/ (Python 3.11+) for fetching, parsing, validating and modelling, separate from the Next.js app. Libraries you may use: requests, pdfplumber (camelot or tabula only if needed), pandas, statsmodels, scikit-learn, pymongo, pytest. Pipelines write to MongoDB; the Next.js app only reads. Provide one CLI: python -m pipeline <command>, a requirements.txt, a README with run instructions and scheduler setup. If you believe TypeScript-only is better for this repo, propose it and explain why before building.

Stage 12.1 - Source registry and provenance
- Add collections DataSource (id, name, publisher, url, type, license/terms note, termsCheckedAt, automationAllowed, updateFrequency), RawDocument (sourceId, url, retrievedAt, sha256, localPath, status), IngestRun (pipeline, startedAt, finishedAt, rowsRead, rowsInserted, rowsQuarantined, errors), QuarantineRow (payload, reason, sourceRef, reviewStatus).
- Register at least: CBSL Daily Price Report, HARTI bulletins, WFP/HDX CSV, World Bank RTFP (estimates), Department of Census and Statistics, Department of Agriculture, Department of Meteorology, Open-Meteo (forecast and historical archive), and any others you actually use.
- For each, open the publisher's page, record the terms or licence you found, and set automationAllowed. Report any source where terms are unclear.

Stage 12.2 - Reference data
- Districts: all 25 with official names, province and coordinates from a reputable open source (national administrative boundary data, GADM or OpenStreetMap), cited.
- Agro-ecological zones: find the official NRMC or Department of Agriculture classification (WL1a through DL5, IL, IU and so on) and map each district or DS division. If no clean machine-readable map exists, build the district-level mapping from the cited document and mark finer levels unverified.
- Crops: for each crop in sriLankaCrops.ts, find the Department of Agriculture crop recommendation (duration, season, suitable zones, soil, pH, elevation, water, spacing, average and potential yield). Replace each hand-written value with the sourced value plus a citation (url and page or section). Store ranges as min and max. Mark anything unsourced as unverified. Do not add crops without sources.
- Markets: Dambulla DEC, Pettah, Narahenpita, Marandagahamula, Peliyagoda, Negombo, Keppetipola, Thambuththegama, Kandy, Meegoda and others in the real sources, with coordinates and district. Keep a market alias table ("Dambulla" maps to "Dambulla Dedicated Economic Centre") and make the market-prices API accept codes and aliases.
- Crop alias table mapping source names (English, plus Sinhala and Tamil where present) to internal crop IDs, with variety and unit handling (Rs/kg, Rs/nut, Rs/dozen).

Stage 12.3 - Price ingestion
- CBSL Daily Price Report: download PDFs by date, store the raw file, extract wholesale and retail tables (rice, vegetables, fruit, other) per market, normalize to MarketPrice rows. Handle layout changes between years. Add golden-file tests using saved sample PDFs from at least three different years, asserting exact values you verified by eye against the PDF.
- Backfill as far back as the source allows (at least 2019 onward if available). Resume safely if interrupted. Report coverage gaps by month.
- HARTI bulletins: find the current publication page and format; ingest what is machine-readable; reuse the PDF parser approach; otherwise provide admin PDF or CSV upload.
- WFP/HDX CSV: ingest the monthly series for long-run history; map to crops and markets with the alias tables.
- World Bank RTFP: ingest as priceType "model_estimate"; never mix with observed prices in charts without a clear label.
- De-duplicate across sources with documented precedence: CBSL or HARTI observed, then WFP compiled, then World Bank estimate.
- Update /api/market-prices, the transport estimate, the farmer price bulletin and buyer reference prices to read this data. Show source and as-of on every price table. Remove the "HARTI live" claim unless the data truly comes from there and is current.

Stage 12.4 - Production, area, yield and demand baselines
- Find Department of Census and Statistics and Department of Agriculture figures for cultivated extent, harvested area, production and yield by crop and season (Maha and Yala), national and district where available. FAOSTAT may fill national gaps (verify). Store each figure with source and year.
- Demand baseline: per-capita consumption by crop from a cited source (food balance sheets or household survey publications) multiplied by district population (Department of Census and Statistics). If no verified per-capita figure exists for a crop, leave demand unverified.
- Replace the hard-coded baseDemandMT and baseSupplyMT chain with these tables (admin-editable, with source and asOf). Keep registered supply and baseline supply as two separate numbers in the UI.

Stage 12.5 - Weather data
- Keep Open-Meteo for 7-day forecasts, cached in WeatherCache.
- Pull at least 10 years of daily history per district (Open-Meteo historical archive or NASA POWER; verify terms) for temperature, humidity and rainfall.
- Compute district climatology (monthly means) for the disease risk model and anomaly detection (for example "rainfall is X percent above normal").
- Expand the weather-code mapping to the full WMO code set; show an explicit offline badge when live data is unavailable.

Stage 12.6 - Price forecasting
- For each crop-market series with enough data, fit a seasonal-naive baseline, ETS or Holt-Winters, and SARIMA. Add a gradient-boosting model with lag, season and weather features only if it beats the others in backtests.
- Backtest with rolling-origin cross-validation; choose the model per series by error. Store method, parameters, trainEnd, horizon, point forecast, 80 and 95 percent intervals, MAPE or sMAPE, and baseline MAPE.
- Output a monthly price forecast (next 3 months) per crop, and a weekly one for fast-moving vegetables only if daily data supports it.
- Write a committed report docs/model-report.md with backtest results for every crop, including crops where forecasting was refused.
- API: /api/forecast/prices?crop=&market=. UI: line chart with history, forecast, interval band, method label, error metric and source badges. Replace the current "confidence" numbers with the backtest-based figure.

Stage 12.7 - Supply, demand and glut or shortage forecast
- Supply for the next 1 to 6 months by crop = baseline supply (seasonal calendar times sourced area times sourced yield, by Maha and Yala) plus registered supply from Cultivation records (expected harvest date and yield). Demand comes from Stage 12.4. Gap and status thresholds live in documented config.
- Produce the national and district views the government portal shows, plus the signal that feeds the farmer's crop recommendation (the 15 percent National Demand and Economics factor) and glut alerts.
- Validate by comparing past-season estimates with actual published production where available, and report the error.

Stage 12.8 - Disease risk, detection and trends (three separate parts in the UI)
Part A, weather-based risk index:
- Build a DiseaseRule table: crop, disease, pathogen type, favourable conditions (temperature range, relative humidity threshold, leaf wetness or rainfall duration, season, growth stage), risk scoring logic, and citations (Department of Agriculture, Rice Research and Development Institute, Horticultural Crop Research and Development Institute, or peer-reviewed Sri Lankan or regional studies). Cover at least the diseases in the knowledge base: rice blast, bacterial leaf blight, sheath blight, brown planthopper if relevant, tomato early and late blight, potato late blight, chilli leaf curl complex, and others you can source.
- Every rule needs a citation. If thresholds cannot be sourced, mark the rule unverified and exclude it from the index by default (admin can opt in).
- Compute a daily risk level (Low, Moderate, High) per district and active crop stage from forecast and recent weather. Show it on the farmer dashboard and weather page and feed government surveillance. Explain drivers in plain language ("humidity above X for Y days").
- Validate by backtesting against any documented historical outbreak periods you can cite. If none can be found, say so and label the index "rule-based, not statistically validated".
Part B, image screening: as defined in Phase 8, plus every screening stored as a DiseaseReport (district, crop, disease, screeningScore, source, createdAt). The score is provisional and is not an accuracy estimate. Do not store the image unless the user opts in.
Part C, disease trends:
- Government surveillance computes counts by district, crop and disease per week, week-over-week change, and cluster detection (at least N reports in one district in 14 days, N configurable). Show the sample size on every chart and a clear note that this reflects reports from app users, not a national census.
- Combine Part A and Part C on one map: risk index (forecast) next to reported cases (observed). Offer CSV export.
- Farmer view: a seasonal disease calendar for their crop and district built from the cited rules plus local report trends.

Stage 12.9 - Scheduling, monitoring, admin
- Scheduled jobs: daily CBSL price fetch, weekly HARTI check, monthly HDX and World Bank refresh, daily weather and disease-risk compute, weekly forecast refit. Provide ready-to-use schedules for GitHub Actions or a Vercel or Node cron, plus an n8n workflow export that calls a protected endpoint. Jobs are idempotent and record an IngestRun.
- Admin console: data freshness per source (green, amber, red by age), last run result, quarantine review queue, manual upload for sources that forbid automation, and a view of unverified values.
- Stale data: if a source is older than its expected frequency, the UI shows a visible "data may be outdated" badge with the date.

Stage 12.10 - Tests and validation
- Parser golden tests, validator tests, alias mapping tests, forecasting tests (known series, expected backtest behaviour), disease rule unit tests, API tests, and an end-to-end test that runs a mini pipeline from saved sample files into a test database and checks the UI shows source and as-of.
- Run everything: typecheck, lint, build, unit, integration, e2e, pytest.
- Produce docs/data-sources.md (every source, terms, update frequency, how it is used), docs/model-report.md (backtests), docs/disease-rules.md (every rule with citation), docs/known-gaps.md (everything unverified or missing).
Done when: price, forecast and disease-risk screens show real sourced data with source and as-of badges; five random price rows match their original PDFs; the quarantine queue works; backtest report and known-gaps list are committed.

======================================================================
G. END-TO-END ACCEPTANCE SCENARIOS
======================================================================
A. Glut loop: log in as the farmer (Nuwara Eliya). Add a 5-acre carrot cultivation. As the officer, open Demand Forecasting: carrot registered supply increased and status moved toward Oversupply (given the baseline). Back as the farmer: Crop Recommendations lowers the carrot score and shows an alternative; a notification exists.
B. Marketplace: farmer publishes a 2,000 kg harvest listing. Buyer finds it with filters and sends an offer. Farmer sees a notification and accepts. An order exists for both; listing quantity is reduced; the cultivation shows contracted.
C. Disease surveillance: three farmers (or one test script) submit blast diagnoses for the same district. Government Surveillance shows a cluster. The officer broadcasts an advisory. Farmers in that district receive it.
D. Weather: the weather page loads for each of the 25 districts; an alert rule fires for a district with seeded or mocked heavy rain; government Climate lists it; a farmer notification is created through the n8n webhook.
E. Access control: each role tries every other role's pages and APIs and is denied; a logged-out user hitting any portal URL is redirected to login; admin creates a user, deactivates them, and that user can no longer log in.
F. Real data: pick five random MarketPrice rows and confirm each matches the stored original PDF or CSV; forecast pages show method, backtest error, interval and source; a crop with too little data shows "Not enough data"; the disease risk map and reported-case trends both display with sample sizes.

======================================================================
H. REPORT FORMAT (send after every phase)
======================================================================
1. What you built (files changed).
2. Commands run with real results (typecheck, lint, build, tests). Say clearly what you could not run or verify.
3. For phases that touch data: sources actually used (URL, date retrieved, terms or licence finding, automation allowed yes or no); rows read, inserted, quarantined; date coverage; parse failure rate.
4. Open questions, and every value left unverified, for a human to decide.
5. Anything you changed from the brief and why.
Do not claim something works unless you ran it. If a source is unreachable from your environment, say so rather than substituting made-up data.

======================================================================
I. START NOW
======================================================================
Do these three things and then stop:
1. Save this brief as docs/BUILD_BRIEF.md and create AGENTS.md from section B.
2. Reply with the confirmation described in "HOW TO WORK" step 2 (files you will change for each of the 11 audit findings, plus any proposed deviations).
3. Wait for my instruction to begin Phase 0.
