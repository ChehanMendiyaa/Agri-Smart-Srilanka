# AgriSmart Sri Lanka

**Intelligent agriculture for a sustainable future.**

AgriSmart is a Next.js App Router application for farmer, agricultural officer, buyer and administrator workflows. It includes a public landing page, role portals, crop planning, weather, market, disease screening, demand charts, sample Sri Lankan administrative data, and server route handlers.

## Current implementation status

This repository is a **demonstration build**, not a production agricultural service. Most dashboard and crop data are illustrative local fixtures. Do not use the demo's crop scores, yields, market prices, demand figures, weather examples or disease examples for farm, trading, treatment or government decisions.

- The demo login now validates the selected role and `demo123` password and issues a signed, HttpOnly session cookie. Portal routes require that signed role session. Demo accounts are public and must never be used for a real deployment.
- MongoDB connection helpers and initial User/Farm schemas exist, but dashboard CRUD and most reports still read bundled demo data. Data is not yet persisted in Atlas.
- Crop suitability deliberately returns **Insufficient Information** until crop rules have reviewed sources, review dates and farm-level inputs. The current crop catalogue is illustrative.
- Demand forecasts and price records are illustrative fixtures, not live HARTI or government figures. The APIs label them as demo data.
- Weather uses Open-Meteo when available and is advisory. It is not an official warning channel.
- Disease screening requires a user-uploaded JPG/PNG/WebP photo and a server-side Gemini key. It is preliminary only; the model does not provide treatment or pesticide directions. When analysis is unavailable, the system returns “Unable to identify reliably.”
- The n8n endpoint requires a configured secret, but currently acknowledges a demo event; it does not dispatch or persist notifications.
- Sinhala/Tamil translations and fixture names still need a complete encoding and editorial review before release.

## Local setup

Requirements: Node.js 20+ and npm.

```bash
npm install
```

Copy `.env.example` to `.env.local`. Generate unique random values for `JWT_SECRET` (at least 32 characters) and `N8N_WEBHOOK_SECRET`. Do not use the example placeholders or the retired demo signing secret. Keep `.env.local` out of source control.

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo accounts

All four public demo users use password `demo123`:

| Role | Email | Portal |
| --- | --- | --- |
| Farmer | `farmer@agrismart.lk` | `/farmer` |
| Government officer | `officer@agrismart.lk` | `/government` |
| Buyer | `buyer@agrismart.lk` | `/buyer` |
| Administrator | `admin@agrismart.lk` | `/admin` |

The password is intentionally shared for presentation only. Replace demo login with password-hashed MongoDB accounts, account recovery, CSRF protections, rate limiting, account lockout, audit logs and a maintained authentication library before production.

## Environment variables

| Name | Required | Purpose |
| --- | --- | --- |
| `JWT_SECRET` | Yes | Signs portal session cookies. Use a unique random secret with 32+ characters. |
| `MONGODB_URI` | No for demo | MongoDB Atlas connection string. Connection/model foundations exist; most screens still use demo fixtures. |
| `GEMINI_API_KEY` | Optional | Enables server-side preliminary disease image screening. Never expose it as `NEXT_PUBLIC_*`. |
| `WEATHER_API_KEY` | Optional | Reserved for a future provider integration; Open-Meteo requires no key. |
| `NEXT_PUBLIC_APP_URL` | Optional | Public app URL. |
| `N8N_WEBHOOK_URL` | Optional | Reserved for an external workflow endpoint. |
| `N8N_WEBHOOK_SECRET` | Optional | Required by the demo webhook route when that integration is used. |

Google Maps is not required; the app uses Leaflet/OpenStreetMap. Do not add any secret to a `NEXT_PUBLIC_` variable.

## Build and deploy

```bash
npm run build
npm start
```

The App Router application is Vercel-compatible. Import the repository into Vercel, select Next.js, and configure a unique `JWT_SECRET` before enabling portal access. Add MongoDB and Gemini variables only after those integrations are configured and tested. Set `NEXT_PUBLIC_APP_URL` to the deployed URL. Never deploy the shared demo accounts for real users.

## Useful project paths

- `src/app` — public site, dashboards, and Route Handlers.
- `src/lib/auth` and `middleware.ts` — signed role session and portal access checks.
- `src/lib/intelligence` — crop screening, demand calculations, weather and Gemini service modules.
- `src/lib/data` — Sri Lanka district/crop fixtures and demo records.
- `src/lib/db` — MongoDB connection helper and initial Mongoose models.
- `scripts/seed.mjs` — initial seed utility.
- `.env.example` — safe variable names and placeholders.

## Production work still required

Before a national or operational launch, implement and review: persistent authentication and role permissions; MongoDB CRUD and migrations/indexes; verified, versioned Department of Agriculture suitability rules; source-backed historical production and demand data with uncertainty; a real market source and timestamp freshness; official weather warnings and alert delivery; carefully validated disease knowledge and image storage; officer case workflows; rate limiting and anti-abuse controls; privacy/retention rules; audit logging; security review; and automated unit, integration, accessibility and build tests.

