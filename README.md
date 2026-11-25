# AgriSmart Sri Lanka

**National Agricultural Intelligence, Crop Planning, and Marketplace Platform.**

AgriSmart is a full-stack Next.js 14 App Router application backed by MongoDB Atlas (Mongoose) for Sri Lankan farmers, government agricultural officers, commercial buyers, and system administrators.

## Platform Architecture & Current Status

- **Persistence**: Core reference datasets (25 districts, crop rules, economic centres, disease knowledge) and all operational entities (`User`, `RegistrationInvite`, `Farm`, `Cultivation`, `HarvestListing`, `BuyerRequirement`, `Offer`, `Order`, `DiseaseReport`, `Notification`, `Directive`, `MarketPrice`, `WeatherCache`, `AuditLog`) are stored in MongoDB via Mongoose.
- **Authentication & Authorization**: Email + bcryptjs password login issues signed, `HttpOnly` JWT session cookies (`jose`). Protected routes are guarded in both `src/middleware.ts` and server route handlers/layouts (`requireApiRole`, `requirePageRole`). Farmers and buyers may self-register; government and administrator self-registration requires an email-bound, single-use administrator invitation. Sessions are invalidated on logout and sensitive account changes.
- **Crop Suitability & Demand Forecasting**: Multi-factor crop suitability evaluates agro-ecological zone, soil, pH, elevation, rainfall/water source, season, and national supply balance from database baselines plus registered `Cultivation` acreage.
- **Market Prices**: Prices stored in `MarketPrice` carry explicit provenance (`source`, `sourceUrl`, `retrievedAt`, `asOfDate`). The platform does **not** claim live automated HARTI scraping where access is unverified; datasets are loaded via sourced pipelines or administrator CSV/data imports.
- **Weather Advisory**: District forecasts fetch from Open-Meteo with a 30-minute MongoDB `WeatherCache` and fall back honestly to offline/unavailable states when unreachable. Outputs are advisory and not an official Department of Meteorology warning channel.
- **AI Crop Disease Screening**: Uses the `@google/genai` SDK on the server reading `GEMINI_MODEL` from environment variables (never exposed to client bundles). Diagnostic treatments are strictly matched against database `DiseaseKnowledge` entries. When `GEMINI_API_KEY` is missing or confidence is below threshold (`< 65`), the API flags uncertainty (`aiFailed` / `uncertain`) without fabricating advice.
- **Trilingual UI**: Full `en` (English), `si` (Sinhala), and `ta` (Tamil) dictionaries verified for key parity in `tests/i18n.test.ts`, paired with `Intl` formatting (`en-LK`, `si-LK`, `ta-LK`).

## Local Setup

Requirements: Node.js 20+ and npm, plus a MongoDB Atlas URI or local MongoDB instance.

```bash
npm install
```

Copy `.env.example` to `.env.local` and set:

- `MONGODB_URI`: MongoDB connection string
- `JWT_SECRET`: random string of at least 32 characters
- `ADMIN_BOOTSTRAP_SECRET`: random 32+ character secret, required only when using the one-time initial-admin setup screen/API (remove after setup)
- `GEMINI_API_KEY` and `GEMINI_MODEL` (e.g. `gemini-3.8-flash`)
- `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` (both optional; leave empty until n8n is ready)
- `CRON_SECRET` (optional; only for scheduled retry/refresh endpoints)
- `NEXT_PUBLIC_APP_URL` and `NEXT_PUBLIC_DEMO_MODE` (`false` in production)

Seed reference datasets (without demo users):

```bash
npm run seed
```

Or seed reference data plus development demo accounts (`NEXT_PUBLIC_DEMO_MODE=true` environments only):

```bash
npm run seed:demo
```

Create an initial production administrator cleanly via CLI (never use default demo passwords):

```bash
npm run create-admin -- --email admin@yourdomain.lk --password "StrongUniquePassword123!" --name "System Admin"
```

Alternatively, set `ADMIN_BOOTSTRAP_SECRET` before deployment and use **Initial admin setup** on the login screen. The endpoint is disabled after any administrator exists; remove the bootstrap secret from the deployment environment after setup.

Start development server:

```bash
npm run dev
```

## Verification & Tests

```bash
npm run typecheck
npm run lint
npm test
npm run build
npm run test:e2e
```

## Deployment (Vercel / Node + MongoDB Atlas)

1. Provision MongoDB Atlas and configure required production variables (`MONGODB_URI`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_DEMO_MODE=false`). Configure `GEMINI_API_KEY`/`GEMINI_MODEL` when enabling diagnosis. n8n URL/secret and `CRON_SECRET` are optional; leaving n8n unset does not prevent startup or internal notifications. See [`docs/N8N_SETUP.md`](docs/N8N_SETUP.md).
2. Run `npm run seed` once against the production database (do **not** set `SEED_DEMO=true` in production).
3. Run `npm run create-admin` once to create the first administrator user.
4. Build and deploy with `npm run build && npm start` or via Vercel. Security headers (`Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, `Permissions-Policy`) are configured in `next.config.mjs`.

## Key Project Paths

- `src/app/` — App Router pages, portal layouts, and API Route Handlers
- `src/components/ui/` — Shared UI primitives (`SourceBadge`, `ChartCard`, `DataTable`, `Modal`, `Toast`, `ErrorState`, etc.)
- `src/lib/server/` — Server-only database models, repositories, services, and auth helpers
- `src/middleware.ts` — Edge JWT verification and portal RBAC guard
- `scripts/` — `seed.ts` and `create-admin.ts` CLI utilities
- `tests/` — Vitest unit and integration test suites
- `e2e/` — Playwright acceptance tests
- `n8n/` — Webhook integration templates and documentation
