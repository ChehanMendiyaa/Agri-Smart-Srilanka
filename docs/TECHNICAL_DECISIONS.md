# Technical Decisions

> Historical decision log. The n8n outbox described below has since been removed from the current project.

## Optional n8n outbox (2026-11-26)

- **Problem:** production startup required n8n credentials even when the integration was intentionally unused. Outbound delivery used fire-and-forget fetch, ignored HTTP error status, and had no persistent retry state.
- **Options:** make n8n mandatory; keep fire-and-forget and rely on n8n; or persist an outbox in the existing MongoDB deployment and retry it through a protected short-lived API route.
- **Decision:** keep credentials optional and add a Mongoose `WebhookDelivery` outbox. Delivery is attempted immediately with a timeout; non-2xx/timeouts retain sanitized status and retry metadata. A CRON_SECRET-protected route processes due records. Stable event IDs are sent to n8n for receiver-side idempotency, and inbound webhook events require an idempotency key backed by the notification's unique seed key.
- **Reason:** keeps local/demo and production startup independent from n8n, uses existing infrastructure, survives Vercel function termination, and avoids an unapproved paid queue.
- **Advantages:** delivery status persists; outbound and inbound duplicate events use stable unique keys; retries are explicit; no external request is made for missing or placeholder settings.
- **Disadvantages:** requires MongoDB and an external scheduler to drain retries; five failures become terminal for manual review; exactly-once behavior requires the receiving n8n workflow to honor `eventId`/`Idempotency-Key`.
- **Affected files:** `.env.example`, `README.md`, `n8n/README.md` and workflow JSON files, `playwright.config.ts`, `src/lib/server/env.ts`, `src/lib/server/models/WebhookDelivery.ts`, `src/lib/server/models/index.ts`, `src/lib/server/repositories/webhookDeliveryRepo.ts`, `src/lib/server/repositories/intelligenceRepo.ts`, `src/lib/server/services/notifyService.ts`, `src/app/api/webhooks/n8n/route.ts`, `src/app/api/cron/n8n-outbox/route.ts`, `src/app/api/admin/n8n-deliveries/route.ts`, and related tests/documentation.
- **Testing:** `npx tsc --noEmit`, `npm run lint`, `npm run test` (37 tests), `npm run build`, `npm run test:e2e` (2 scenarios), and Python ETL tests (8) passed after the change. Real external delivery remains unverified without configured credentials.

## Source honesty and forecasting

- **Problem:** agricultural recommendations and market forecasts can be mistaken for official measured values.
- **Decision:** retain provenance, confidence/status, as-of dates and explicit null/unverified states in curated records; quarantine questionable imports; compare price models to seasonal-naive baselines and refuse insufficient data.
- **Tradeoff:** some screens may show less data, but the product avoids inventing measurements or overstating model accuracy.
- **Evidence:** `docs/data-sources.md`, `docs/known-gaps.md`, and `docs/model-report.md`.

## Web application architecture

- **Decision:** keep Next.js App Router, Mongoose, Zod, and existing page designs. Put authorization, persistence, external APIs and business rules on the server. Keep Python ETL separate from request-time web code.
- **Reason:** matches the existing stack, Vercel execution model, and project rules while limiting new dependencies.
