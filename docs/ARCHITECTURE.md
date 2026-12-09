# Architecture

## Runtime

- Next.js 14 App Router serves the React/Tailwind portals and route handlers.
- `src/middleware.ts` handles route-level session checks; API handlers use `requireApiRole` for defense in depth.
- `src/lib/server/` contains server-only MongoDB models, repositories, auth and domain services. Client pages call JSON APIs through the shared fetcher.
- MongoDB Atlas (Mongoose) stores account, farm, marketplace, notification, reference, weather and pipeline records. MongoDB is required for persisted application flows; the app fails clearly when it is unavailable.
- The Python package under `data-pipeline/` collects and normalizes external datasets, validates them, quarantines questionable rows and writes curated records to MongoDB.
- The disease API sends authenticated images to Gemini for preliminary vision screening and falls back to Groq when Gemini is unavailable, busy, or returns an invalid response. Next.js joins classifications only to disease-knowledge records with `verified=true` and complete provenance (`source`, `sourceUrl`, `retrievedAt`, `asOfDate`). Other seeded entries remain unverified and do not supply treatment guidance. Model scores are explicitly uncalibrated and are not used with an arbitrary cutoff. A separate FastAPI/EfficientNet service exists in `ml-service/`, but it is not currently wired into the Next.js recognition request path. Open-Meteo is used by the weather service. External integrations stay server-side.

## Main flow

```text
Browser -> Middleware -> App Router page -> API route -> session/role check
                                                -> Zod validation
                                                -> repository -> MongoDB
                                                -> Gemini vision -> Groq vision fallback
                                                -> verified disease knowledge lookup
                                                -> optional Gemini explanation/chat
```

Data pipeline:

```text
Source -> fetch/cache -> validate/normalize -> quarantine or MongoDB
       -> forecasting / disease risk -> API -> role-specific dashboard
```

Notifications are persisted in MongoDB and served through the in-app notification APIs. Scheduled weather and data refreshes use the protected pipeline endpoint and can be invoked by an external scheduler.

## Deployment assumptions

- Vercel runs the web application and API routes; MongoDB Atlas supplies persistence.
- `GEMINI_API_KEY`, `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL`, `GROQ_API_KEY`, and `GROQ_MODEL` are server-only. The Groq key is optional, but needed for provider fallback.
- The standalone `ml-service/` FastAPI service is deployed and operated separately; the Next.js application does not currently call it.
- Python pipeline scheduling is external (for example, a controlled GitHub Actions schedule). It is not a long-running Vercel process.
- Production environment validation requires MongoDB and a strong session secret. Gemini credentials are only needed when enabling diagnosis. `CRON_SECRET` is needed only when invoking the protected scheduled pipeline endpoint.
- Open-Meteo's free tier is documented as non-commercial; commercial operation needs a suitable license.

See [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md), [API_SPECIFICATION.md](./API_SPECIFICATION.md), and [DATA_PIPELINE.md](./DATA_PIPELINE.md).
