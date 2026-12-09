STALE - snapshot from another project state. Do not use.

# API Test Report

## Scope and method

This is a historical test inventory. Its results do not verify the current modified tree. Current Next.js 14 middleware is `src/middleware.ts`.

The Next production build discovered 47 API route handlers. Their source paths and route-level auth/validation patterns were inventoried. TypeScript, lint, Vitest, and production build ran successfully. No HTTP integration tests were run: the local environment had a MongoDB URI but did not identify a dedicated isolated test database. The Playwright harness starts a separate build directory but inherits the same Mongo connection environment, so it is not itself database isolation.

Therefore, this report does **not** claim endpoint response codes, real authorization behavior, Mongo persistence, or external service behavior passed. Static route guard presence is not a verified authorization test.

## Endpoint inventory

| Endpoint | Methods exported by source | Source-level guard note | Runtime result |
|---|---|---|---|---|
| `/api/admin/datasets` | GET, POST, PATCH | Handler role guard | NOT RUN |
| `/api/admin/health` | GET | Handler role guard | NOT RUN |
| `/api/admin/invitations` | POST | Handler role guard | NOT RUN |
| `/api/admin/pipeline` | GET, PATCH, POST | Handler role guard | NOT RUN |
| `/api/admin/users` | GET, POST, PATCH | Handler role guard | NOT RUN |
| `/api/auth/bootstrap` | POST | Handler policy needs staging verification | NOT RUN |
| `/api/auth/login` | POST | Public entry; handler validation/rate limit | NOT RUN |
| `/api/auth/logout` | POST | Public entry; session-cookie behavior | NOT RUN |
| `/api/auth/me` | GET, PATCH | Handler role/session guard | NOT RUN |
| `/api/auth/register` | POST | Public entry; handler validation | NOT RUN |
| `/api/buyer-requirements` | GET, POST | Handler role guard | NOT RUN |
| `/api/buyer-requirements/[id]` | PATCH | Handler role/ownership guard | NOT RUN |
| `/api/cron/pipeline` | POST | Cron-secret route | NOT RUN |
| `/api/crop-recommendation` | POST | Exact public middleware exception; handler policy must be verified | NOT RUN |
| `/api/cultivations` | GET, POST | Handler role guard | NOT RUN |
| `/api/cultivations/[id]` | PATCH, DELETE | Handler role/ownership guard | NOT RUN |
| `/api/demand-forecasting` | GET | Handler role guard | NOT RUN |
| `/api/directives` | GET, POST | Handler role guard | NOT RUN |
| `/api/disease-detection` | GET, POST | Farmer/government/admin handler role guard | NOT RUN |
| `/api/disease-detection/chat` | POST | Farmer and own confirmed report guard | NOT RUN |
| `/api/disease-detection/confirm` | POST | Farmer and report-owner guard | NOT RUN |
| `/api/disease-reports` | GET, POST | Handler role guard | NOT RUN |
| `/api/disease-risk` | GET | Handler role guard | NOT RUN |
| `/api/farmer/dashboard` | GET | Handler role guard | NOT RUN |
| `/api/farms` | GET, POST | Handler role guard | NOT RUN |
| `/api/farms/[id]` | GET, PATCH | Handler role/ownership guard | NOT RUN |
| `/api/forecast/crop/[id]` | GET | Handler role guard | NOT RUN |
| `/api/forecast/national` | GET | Handler role guard | NOT RUN |
| `/api/forecast/prices` | GET | Handler role guard | NOT RUN |
| `/api/government/overview` | GET | Handler role guard | NOT RUN |
| `/api/harvest-listings` | GET, POST | Handler role guard | NOT RUN |
| `/api/harvest-listings/[id]` | PATCH | Handler role/ownership guard | NOT RUN |
| `/api/language` | POST | Public entry; language validation | NOT RUN |
| `/api/market-prices` | GET | Handler role guard | NOT RUN |
| `/api/notifications` | GET | Handler role guard | NOT RUN |
| `/api/notifications/read` | PATCH | Handler role guard | NOT RUN |
| `/api/offers` | GET, POST | Handler role guard | NOT RUN |
| `/api/offers/[id]` | PATCH | Handler role/ownership guard | NOT RUN |
| `/api/orders` | GET | Handler role guard | NOT RUN |
| `/api/orders/[id]` | PATCH | Handler role/ownership guard | NOT RUN |
| `/api/public/overview` | GET | Exact public middleware exception; handler behavior inspected only at route level | NOT RUN |
| `/api/reference` | GET | Exact public middleware exception; handler behavior inspected only at route level | NOT RUN |
| `/api/transport-estimate` | GET | Handler role guard | NOT RUN |
| `/api/weather` | GET | Handler role guard | NOT RUN |

Methods above were inventoried from exported route handler functions. “Handler role guard” describes a static source pattern only; it does not prove role correctness or object ownership under live requests. Zod use is visible in a subset of routes, but no claim is made that every API validates all input correctly.

## Static review observations

- API routes generally use `requireApiRole`; the Next.js 14 `src/middleware.ts` provides an additional authentication gate, with role-specific route checks still required in handlers. The public-path allowlist uses exact route matches; every public handler must retain its own validation or secret check.
- The disease image endpoint validates a base64 JPEG/PNG/WebP payload, applies a per-user rate limit and request-size guard, and avoids saving the original image in its report record. These controls were source-reviewed, not HTTP-tested.
- Disease chat checks that the report belongs to the farmer, is confirmed, and corresponds to the selected verified knowledge entry. A static crop-id mismatch issue is recorded in the system report.
- No requests were sent to the configured database, Gemini, or Open-Meteo from this API audit.

## Required next API test pass

Run the full endpoint method/role/invalid-input matrix in staging with a dedicated test database and test accounts. For every mutating endpoint, assert before/after database state and owner scoping. Add explicit public-route, cron-secret, 401, 403, 404, malformed-body, oversized-image, and rate-limit cases. Do not use the production Mongo connection for these tests.

