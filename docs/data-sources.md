# AgriSmart Sri Lanka - Verified Data Sources & Governance

All external datasets registered in the MongoDB `datasources` collection and ingested via `data-pipeline/` are audited below.

| Source ID | Publisher | URL | Data Type | License / Terms Verified | Automation Allowed | Update Frequency | Expected Max Age |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `wfp_hdx` | World Food Programme / HDX | https://data.humdata.org/dataset/0298c598-d312-4771-b564-f4ac4d831f05/resource/3638f0d6-9969-48cf-a919-1d879d037ec6/download/wfp_food_prices_lka.csv | Observed commodity prices (`LKR/kg`) | **CC BY-IGO** (compiled from HARTI / DCS / CBSL bulletins) | Yes (`auto`) | Monthly | 45 days |
| `worldbank_rtfp` | World Bank Group (HDX Mirror) | https://data.humdata.org/dataset/faa148e7-c81d-4bce-a68a-723731208311/resource/ec5d2a34-3c19-4380-8a76-4d203f4fd0db/download/real-time-food-prices-for-sri-lanka.csv | Modelled market estimates (`isEstimate=true`) | **CC BY** (model estimates; stored separately and hidden from forecast training) | Yes (`auto`) | Monthly | 45 days |
| `worldbank_indicators` | World Bank Group | https://api.worldbank.org/v2/country/LKA/indicator/AG.YLD.CREL.KG | National cereal yield (`AG.YLD.CREL.KG`) & total population (`SP.POP.TOTL`) | **CC BY 4.0** | Yes (`auto`) | Seasonal | 365 days |
| `open_meteo_forecast` | Open-Meteo | https://api.open-meteo.com/v1/forecast | 7-day daily weather forecast | **Free non-commercial / research tier (CC BY 4.0)** — commercial tier required before commercial launch | Yes (`auto`) | Daily | 2 days |
| `open_meteo_archive` | Open-Meteo / Copernicus ERA5 | https://archive-api.open-meteo.com/v1/archive | 10-year daily ERA5 historical climate (`2016-01-01` to `2025-12-31`) | **Non-commercial free tier (Copernicus ERA5 CC BY 4.0)** | Yes (`auto`) | Monthly | 60 days |
| `geoboundaries_lka` | geoBoundaries / OpenStreetMap | https://www.geoboundaries.org/api/current/gbOpen/LKA/ADM2/ | Sri Lanka 25 ADM2 district boundary metadata | **ODbL-1.0** | Yes (`auto`) | Static | 365 days |
| `doa_srilanka` | Department of Agriculture Sri Lanka (RRDI / HORDI / FCRDI) | https://doa.gov.lk/ | Agronomic & crop disease risk advisories (`robots.txt Allow: /`, `Crawl-delay: 5`) | Government extension material | Yes (`auto`, rate-limited >= 5s) | Static | 365 days |
| `cbsl_daily` | Central Bank of Sri Lanka (CBSL) | https://www.cbsl.gov.lk/en/statistics/economic-indicators/price-report | Daily wholesale/retail price PDF bulletins | HTTP `403 Forbidden` returned on `robots.txt` & PDF endpoint -> marked **`manual_import`** via Admin UI & `python -m pipeline parse-cbsl` | **No** (`manual_import`) | Daily | 3 days |
| `harti_bulletin` | Hector Kobbekaduwa Agrarian Research and Training Institute | https://www.harti.gov.lk | Weekly food commodity price bulletin | Origin TLS handshake timed out from host -> marked **`manual_import`** via Admin UI | **No** (`manual_import`) | Weekly | 10 days |
| `dcs_srilanka` | Department of Census & Statistics (Sri Lanka) | http://www.statistics.gov.lk/Agriculture/StaticalInformation | District crop extent, production & consumption statistics | No verified automated machine endpoint -> **`manual_import`** | **No** (`manual_import`) | Seasonal | 180 days |

## Rate Limiting & Raw Document Caching
- All automated HTTP fetches use `RateLimitedSession` in `data-pipeline/pipeline/fetcher.py` (minimum `1.0s` between calls per host; `5.0s` for `doa.gov.lk`).
- Every downloaded artifact or uploaded manual PDF is hashed with SHA-256, stored under `data/raw/<sourceId>/`, and recorded in the MongoDB `rawdocuments` collection.
- Unchanged URLs reuse cached local files when available instead of re-downloading redundantly.
