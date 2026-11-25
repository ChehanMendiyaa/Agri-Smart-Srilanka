# API Specification

All application JSON APIs use `{ success: true, data }` on success and `{ success: false, error }` on failure. Protected handlers check the session and role in addition to middleware. Mutating JSON input is validated with Zod; error responses do not expose stack traces.

| Route family | Methods | Access | Purpose |
| --- | --- | --- | --- |
| `/api/auth/login`, `/register`, `/logout`, `/me`, `/bootstrap` | POST/GET | Public for sign-in/bootstrap; session for account operations | Session lifecycle and invited registration. Initial bootstrap requires its one-time secret. |
| `/api/farms`, `/api/farms/[id]` | GET/POST/PATCH/DELETE | Farmer | Farmer-owned farm CRUD/archive. |
| `/api/cultivations`, `/api/cultivations/[id]` | GET/POST/PATCH/DELETE | Farmer | Farm-linked cultivation management. |
| `/api/harvest-listings`, `/api/harvest-listings/[id]` | GET/POST/PATCH/DELETE | Farmer and buyer according to operation | Publish and discover harvest supply. |
| `/api/buyer-requirements`, `/api/buyer-requirements/[id]` | GET/POST/PATCH/DELETE | Buyer and farmer according to operation | Procurement needs and matching supply. |
| `/api/offers`, `/api/offers/[id]` | GET/POST/PATCH | Farmer/buyer ownership checks | Offers and accepted-offer transitions. |
| `/api/orders`, `/api/orders/[id]` | GET/POST/PATCH | Farmer/buyer ownership checks | Contract lifecycle; no payment provider. |
| `/api/notifications`, `/api/notifications/read` | GET/PATCH | Signed-in user | Inbox, unread count and read/delete state. |
| `/api/crop-recommendation`, `/api/weather`, `/api/market-prices`, `/api/transport-estimate` | GET/POST | Public or signed-in by handler | Reference-based crop, weather and market services. Check freshness/provenance fields before treating data as current. |
| `/api/disease-detection`, `/api/disease-reports`, `/api/disease-risk` | POST/GET | Signed-in farmer; government read access | Advisory image analysis and disease monitoring. |
| `/api/forecast/*`, `/api/demand-forecasting` | GET | Public/government according to handler | Curated forecast and demand outputs. Limited history can yield no forecast. |
| `/api/government/overview`, `/api/directives` | GET/POST | Government officer | Aggregated monitoring and directives. |
| `/api/admin/*` | GET/POST/PATCH/DELETE | Admin | User, dataset, pipeline and service operations. |
| `/api/admin/n8n-deliveries` | GET/POST | Admin | View recent persisted outbox status and requeue a terminal failed event. |
| `/api/webhooks/n8n` | GET/POST | GET is health metadata; POST requires `x-n8n-secret` and a stable `eventId` or matching `Idempotency-Key` | n8n-originated notification event ingestion with duplicate prevention. No secret in query strings. |
| `/api/cron/pipeline` | POST | `x-cron-secret` or configured shared cron credential | Weather-cache refresh. |
| `/api/cron/n8n-outbox` | POST | `x-cron-secret` with `CRON_SECRET` | Process up to ten due external deliveries per invocation. |

Use source files as the authoritative contract: route schemas and role guards may evolve independently of this summary. No OpenAPI document is generated at this time.
