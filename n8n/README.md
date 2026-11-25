# AgriSmart Sri Lanka — n8n Automation Workflows

Import these JSON workflow files into your self-hosted or cloud n8n instance (`Workflows -> Import from File`).

## Environment Variables Required in n8n

- `AGRISMART_BASE_URL` (e.g. `https://your-domain.vercel.app` or `http://host.docker.internal:3000`)
- `N8N_WEBHOOK_SECRET` (must match the 32+ character `N8N_WEBHOOK_SECRET` configured in `.env.local` / Vercel)

## Workflows

1. **`workflow-a-weather-alert-cron.json`** — Runs daily at 06:00 Asia/Colombo, checks Open-Meteo for major farming districts, and posts `WEATHER_ALERT` events to `/api/webhooks/n8n` when heavy rainfall is forecast.
2. **`workflow-b-oversupply-broadcast.json`** — Webhook listener triggered by AgriSmart when a crop crosses oversupply thresholds, then forwards alerts back into AgriSmart notifications and optional SMS/WhatsApp nodes.
3. **`workflow-d-harvest-matching.json`** — Receives buyer requirement/harvest match events and posts `HARVEST_NOTIFICATION` notifications back to AgriSmart.

## Verification

```bash
curl -X POST http://localhost:3000/api/webhooks/n8n \
  -H "Content-Type: application/json" \
  -H "x-n8n-secret: $N8N_WEBHOOK_SECRET" \
  -d '{"workflow":"WEATHER_ALERT","district":"Nuwara Eliya","message":"Heavy afternoon showers expected (>45mm).","severity":"WARNING","targetUserRole":"FARMER"}'
```
