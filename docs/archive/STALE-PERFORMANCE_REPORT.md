STALE - snapshot from another project state. Do not use.

# Performance Report

## Measurements actually collected

| Measurement | Result | Conditions |
|---|---:|---|
| `npm run build` wall time | 15.6 seconds | Local Windows workspace; final Next.js production build; single observed run |
| Vitest suite wall time | 1.63 seconds | 12 files / 43 tests; run concurrently with other validation commands |
| Python pipeline suite | 5.58 seconds | 8 pytest cases; local project virtual environment |
| Lighthouse performance/accessibility/SEO | NOT MEASURED | No browser audit run |
| API response latency / Mongo query timing | NOT MEASURED | No isolated test DB or API workflow run |
| Gemini response/failover latency | NOT MEASURED | No live model request was sent |
| Open-Meteo response latency | NOT MEASURED | No external weather request was sent |
| Bundle size / Core Web Vitals / memory | NOT MEASURED | No browser/profiling run |

## Observations from source

- Weather uses a 30-minute Mongo-backed cache, a 7-second fetch abort timer, and a stale cached response marked `OFFLINE_ESTIMATE`; this was not timed or exercised live.
- Disease screening depends on remote Gemini response time. The code tries a secondary model only when the primary responds with HTTP 503; 429/high-demand behavior does not fail over. No response-time SLO or latency histogram was available in this audit.
- Build success confirms compilation only. It does not establish first-contentful paint, interaction latency, or server/database performance.

## Follow-up measurement plan

Run Lighthouse and a browser timing pass against a staging build with known seed data; measure desktop and mobile (320–1920px), authenticated dashboards, chart/map render, server route timings, Mongo query plans, weather cache hit/miss, and AI p50/p95 plus timeout/fallback rates. Record device/browser, network throttling, cache state, data volume, and repeat count with each score. Do not treat these unmeasured values as zero or pass.

