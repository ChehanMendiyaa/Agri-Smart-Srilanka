# AgriSmart Sri Lanka — n8n Automation Workflows

Import these JSON workflow files into your self-hosted or cloud n8n instance (`Workflows -> Import from File`).

## Environment Variables Required in n8n

- `AGRISMART_BASE_URL` (e.g. `https://your-domain.vercel.app` or `http://host.docker.internal:3000`)
- `N8N_WEBHOOK_SECRET` (must match the 32+ character `N8N_WEBHOOK_SECRET` configured in the AgriSmart deployment)

AgriSmart's n8n integration is optional. Leave `N8N_WEBHOOK_URL` and `N8N_WEBHOOK_SECRET` empty until a real endpoint is ready. Internal notifications continue to work. Never use a placeholder URL/secret or pass the secret in a query string.

For app-to-n8n delivery, configure the n8n production webhook as `N8N_WEBHOOK_URL`. The app sends `x-n8n-secret`, an `Idempotency-Key` header, and a stable `eventId` in the JSON body. Configure the workflow to deduplicate by event ID. Delivery status is persisted in MongoDB and retried by `POST /api/cron/n8n-outbox` using a separate `CRON_SECRET`; schedule that endpoint externally. See [`../docs/N8N_SETUP.md`](../docs/N8N_SETUP.md).

## Workflows

1. **`workflow-a-weather-alert-cron.json`** — Runs daily at 06:00 Asia/Colombo, checks Open-Meteo for major farming districts, and posts `WEATHER_ALERT` events to `/api/webhooks/n8n` when heavy rainfall is forecast.
2. **`workflow-b-oversupply-broadcast.json`** — Webhook listener triggered by AgriSmart when a crop crosses oversupply thresholds, then forwards alerts back into AgriSmart notifications and optional SMS/WhatsApp nodes.
3. **`workflow-d-harvest-matching.json`** — Receives buyer requirement/harvest match events and posts `HARVEST_NOTIFICATION` notifications back to AgriSmart.

## Verification

```bash
curl -X POST http://localhost:3000/api/webhooks/n8n \
  -H "Content-Type: application/json" \
  -H "x-n8n-secret: $N8N_WEBHOOK_SECRET" \
  -H "Idempotency-Key: weather-test-run-0001" \
  -d '{"eventId":"weather-test-run-0001","workflow":"WEATHER_ALERT","district":"Nuwara Eliya","message":"Heavy afternoon showers expected.","severity":"WARNING","targetUserRole":"FARMER"}'
```
