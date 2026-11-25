# Architecture

## Runtime

- Next.js 14 App Router serves the React/Tailwind portals and route handlers.
- `src/middleware.ts` handles route-level session checks; API handlers use `requireApiRole` for defense in depth.
- `src/lib/server/` contains server-only MongoDB models, repositories, auth and domain services. Client pages call JSON APIs through the shared fetcher.
- MongoDB Atlas (Mongoose) stores account, farm, marketplace, notification, reference, weather and pipeline records. MongoDB is required for persisted application flows; the app fails clearly when it is unavailable.
- The Python package under `data-pipeline/` collects and normalizes external datasets, validates them, quarantines questionable rows and writes curated records to MongoDB.
- Gemini image analysis is called by the disease API using `@google/genai`; Open-Meteo is used by the weather service. External integrations stay server-side.

## Main flow

```text
Browser -> Middleware -> App Router page -> API route -> session/role check
                                                -> Zod validation
                                                -> repository -> MongoDB
                                                -> service / external provider
```

Data pipeline:

```text
Source -> fetch/cache -> validate/normalize -> quarantine or MongoDB
       -> forecasting / disease risk -> API -> role-specific dashboard
```

Notifications are persisted first. Optional outbound n8n events use a MongoDB outbox and a scheduled retry endpoint; internal notifications work without n8n credentials.

## Deployment assumptions

- Vercel runs the web application and API routes; MongoDB Atlas supplies persistence.
- Python pipeline scheduling is external (for example, a controlled GitHub Actions schedule). It is not a long-running Vercel process.
- Production environment validation requires MongoDB and a strong session secret. Gemini, n8n and cron credentials are optional unless their respective features are activated.
- Open-Meteo's free tier is documented as non-commercial; commercial operation needs a suitable license.

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md), [API_SPECIFICATION.md](./API_SPECIFICATION.md), [DATA_PIPELINE.md](./DATA_PIPELINE.md), and [N8N_SETUP.md](./N8N_SETUP.md).
