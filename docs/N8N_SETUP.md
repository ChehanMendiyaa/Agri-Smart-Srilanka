# n8n Setup

n8n is optional. Internal notifications are stored in MongoDB and continue to work with both n8n variables empty. External delivery is disabled unless a real webhook URL and a random secret of at least 32 characters are configured. No production n8n URL or secret is included in this repository.

## Configure n8n

1. Create an n8n workflow and add a **Webhook** trigger.
2. Set the method to **POST** and choose a private production path. Activate the workflow and copy its production URL.
3. Add a header authentication check for `x-n8n-secret`, comparing it with an n8n credential or secret environment value. Do not place the secret in the URL or workflow export.
4. Process the body idempotently using `eventId` (also sent as `Idempotency-Key`) so retrying a delivery cannot repeat an irreversible workflow action.
5. Return a 2xx response only after the workflow has accepted the event. Non-2xx responses and timeouts are retried.

## Configure AgriSmart

Set these values in the deployment's server environment when ready:

```dotenv
N8N_WEBHOOK_URL=https://your-n8n-instance/webhook/your-production-path
N8N_WEBHOOK_SECRET=your-random-secret-of-at-least-32-characters
CRON_SECRET=your-independent-random-cron-secret
```

These are examples only. Keep the real values out of source control and never use `NEXT_PUBLIC_` prefixes. Production URLs must use HTTPS. If either n8n value is absent, outbound delivery is disabled and records are labeled `not_configured`; app notifications still persist normally.

## Payload and retry behavior

Outbound events contain `eventId`, `workflow`, `severity`, `title`, `message`, `districts` and `role`. The sender authenticates with `x-n8n-secret`, adds `Idempotency-Key`, and waits up to 3.5 seconds. Delivery state is stored in `WebhookDelivery`; non-2xx responses and network errors are retried with exponential delay, up to five attempts, then marked `failed` for operator review. Payload and error logs do not contain credentials or response bodies.

Schedule a POST to `/api/cron/n8n-outbox` using the `x-cron-secret` header and `CRON_SECRET` to retry due records. The route processes at most ten records per invocation. Use an external scheduler such as n8n's Schedule Trigger or a Vercel Cron Job. If using a Vercel Cron Job, configure its cron schedule in `vercel.json` and provide the `x-cron-secret` header through a secure mechanism; do not commit a secret in that file. No paid queue is required, but MongoDB availability is required for durable delivery state.

## Test without credentials

- Keep `N8N_WEBHOOK_URL=` and `N8N_WEBHOOK_SECRET=` in local development until a real endpoint is available.
- Internal notification APIs do not depend on n8n.
- Automated tests mock HTTP delivery and cover not-configured, success and non-2xx outcomes.
- Real n8n delivery cannot be verified until credentials and a workflow are supplied and activated.

## Inbound notifications

n8n can also POST a validated event to `/api/webhooks/n8n` with `x-n8n-secret` and a stable `eventId` (or matching `Idempotency-Key` header). Repeated submissions with the same ID create only one internal notification. The handler stores an internal notification; it does not call arbitrary recipients directly. The health endpoint reports whether the gateway is configured. Do not enable the gateway with a placeholder secret.
