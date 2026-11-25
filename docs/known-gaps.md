# Known Data Gaps & Human Verification Required

Per `AGENTS.md` and Phase 12 non-negotiable rules, unverified figures are stored as `null` (`verified: false`) and documented below instead of invented.

| Gap Area | Current Status in Database | Reason | Recommended Resolution |
| --- | --- | --- | --- |
| **CBSL Daily Price Reports (`cbsl_daily`)** | `automationAllowed: false`, `ingestMode: manual_import` | `www.cbsl.gov.lk` returned `403 Forbidden` to automated HTTP requests on `robots.txt` and PDF URLs | Download PDFs manually from CBSL website and run `python -m pipeline parse-cbsl --file <pdf> --date YYYY-MM-DD`, or upload rows in `/admin/datasets?tab=manual` |
| **HARTI Weekly Bulletins (`harti_bulletin`)** | `automationAllowed: false`, `ingestMode: manual_import` | `www.harti.gov.lk` TLS handshake timed out from this environment | Upload weekly CSV exports through `/admin/datasets?tab=manual` |
| **Crop-Specific Production Extent (`productionstats`)** | Paddy uses verified World Bank `AG.YLD.CREL.KG`; non-paddy vegetable crops (`carrot-nuwaraeliya`, `tomato`, `beans`, etc.) store `null` with `verified: false` | DCS district seasonal extent/production reports are PDF tables without an automated machine API | Ingest verified DCS seasonal Maha/Yala extent CSVs into `productionstats` with `verified: true` |
| **Per-Capita Crop Consumption (`demandbaselines`)** | Total Sri Lanka population uses verified World Bank `SP.POP.TOTL`; `perCapitaKgPerYear` and `annualDemandMT` are `null` (`verified: false`) | DCS HIES per-capita vegetable consumption breakdown is not available via automated API | Load verified DCS HIES household consumption table and mark `verified: true` |
| **Brown Planthopper Rule (`rule-rice-bph-unverified`)** | `verified: false`, `adminOptIn: false` (excluded by default) | Exact temperature/humidity outbreak trigger not verified against a single RRDI numeric table | Agronomy specialist to verify RRDI numeric weather thresholds before enabling `verified: true` |
| **Open-Meteo Commercial Licensing** | Free non-commercial tier (`CC BY 4.0` data) active | Free Open-Meteo endpoint prohibits production commercial SaaS usage | Upgrade to Open-Meteo paid commercial plan before commercial launch |
| **Disease Risk Statistical Calibration** | Labeled `rule-based, not statistically validated` | No multi-year historical field outbreak census exists yet to empirically calibrate false-positive/false-negative rates | Collect verified extension officer confirmations over 2+ Maha/Yala seasons to calibrate thresholds |
