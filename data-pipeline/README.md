# AgriSmart Sri Lanka — Real Data Ingestion & Forecasting Pipeline

Python 3.11+ offline ETL, validation, anomaly quarantine, time-series forecasting, and weather-driven disease risk package.
The Next.js application only reads curated collections from MongoDB (`datasources`, `rawdocuments`, `ingestruns`, `quarantinerows`, `marketprices`, `forecasts`, `productionstats`, `demandbaselines`, `climatologies`, `diseaserules`, `diseaseriskindexes`).

## Setup

```bash
cd data-pipeline
python -m venv .venv
# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# Linux / macOS:
# source .venv/bin/activate
pip install -r requirements.txt
```

Set `MONGODB_URI` in environment (or the repository's `.env.local`).

## CLI Commands

```bash
# Run from data-pipeline/
python -m pipeline register-sources
python -m pipeline sync-reference
python -m pipeline ingest-hdx
python -m pipeline ingest-worldbank-rtfp
python -m pipeline parse-cbsl --file ../data/raw/cbsl_daily/sample.pdf --date 2026-10-15
python -m pipeline sync-production
python -m pipeline sync-climatology
python -m pipeline train-forecasts
python -m pipeline compute-disease-risk
python -m pipeline run-all
```

## Scheduler Setup

- **Daily** (CBSL manual upload / Open-Meteo disease risk): `01:00 UTC` via `.github/workflows/data-pipeline.yml` or another protected scheduler (`POST /api/cron/pipeline` + `python -m pipeline compute-disease-risk`).
- **Weekly** (forecast refit & HARTI bulletin check): Mondays `02:00 UTC` -> `python -m pipeline train-forecasts`.
- **Monthly** (HDX WFP & World Bank RTFP refresh): 1st of month `03:00 UTC` -> `python -m pipeline ingest-hdx && python -m pipeline ingest-worldbank-rtfp && python -m pipeline train-forecasts`.

## Tests

```bash
pytest -v
```
