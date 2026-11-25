# Agricultural Data Pipeline

## Stages

1. **Collect:** `data-pipeline/pipeline/` fetches registered automated sources or accepts reviewed manual imports. Raw files are cached and hashed where applicable.
2. **Validate and normalize:** source adapters normalize crop/market aliases, units and dates. Invalid or ambiguous records are quarantined instead of silently converted into trusted data.
3. **Store:** curated and quarantined data are persisted to MongoDB with source ID/URL, retrieval time and observation/as-of date.
4. **Process:** forecasting, climatology and disease-risk jobs consume curated inputs. Forecasts record method, training period, observation count, baseline comparison and null results when data is insufficient.
5. **Serve:** Next.js APIs read curated collections and render source/freshness/confidence badges.
6. **Monitor:** `DataSource`, `IngestRun` and quarantine records expose recent status for admin review.

## Sources and caveats

The verified source registry and access/licensing notes are in [data-sources.md](./data-sources.md). CBSL and HARTI records currently use manual import where automated access could not be verified. Some district-level production and per-capita demand values remain null/unverified. See [known-gaps.md](./known-gaps.md).

The pipeline is a Python package; it is not a continuously running service. Configure a scheduler with `MONGODB_URI` and use the documented CLI commands in [data-pipeline/README.md](../data-pipeline/README.md). Do not schedule sources marked manual-only. `CRON_SECRET` is only for the protected web cron routes, not Python CLI authentication.

## Failure and quality behavior

- Failed collection runs are recorded; cached raw documents are not overwritten as if a new fetch succeeded.
- Validation problems go to quarantine for an authorized reviewer.
- Estimates are distinguished from observations and excluded from historical observed-price training.
- Insufficient history yields an explicit no-forecast/baseline result; model accuracy is reported in [model-report.md](./model-report.md).
- Weather and model results must be shown with their actual observation/as-of timestamps. Never label fallback data as live.

## Validation commands

From the repository root, with `pytest` and the dependencies in `data-pipeline/requirements.txt` installed:

```powershell
python -m pytest data-pipeline/tests -q
```
