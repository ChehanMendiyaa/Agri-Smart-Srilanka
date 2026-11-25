# Implementation Roadmap

## Verified phases in current `main`

| Phase | Current implementation |
| --- | --- |
| 0–1 | Baseline hygiene, environment validation, Mongo repositories/models, session auth and role authorization. |
| 2–3 | Shared design tokens/components and auth shell/registration. |
| 4–5 | Farmer farm/cultivation services and farmer/buyer marketplace with offers and order state machine. |
| 6 | Persistent notifications and authenticated n8n gateway; this update adds durable outbound delivery status/retries. |
| 7 | Government/admin summaries, directives, dataset operations and CSV/manual imports. |
| 8 | Server-side Gemini disease analysis, response validation and disease-report persistence. |
| 9–10 | English/Sinhala/Tamil dictionaries, fonts, public demo APIs and UI consistency improvements. |
| 11 | QA, security headers, admin tooling and end-to-end tests. |
| 12 | Python ETL, provenance/quarantine, climatology, price backtests and disease-risk output. |

## Remaining operational work

1. Configure MongoDB Atlas and production secrets, then run deployment smoke tests against the production-like environment.
2. Obtain/verify commercial terms for weather and any market data intended for commercial use.
3. Manually acquire and review CBSL/HARTI/DCS datasets where automated access is unavailable; replace remaining null/unverified inputs only with sourced records.
4. Collect extension-officer-confirmed disease outcomes to calibrate rule thresholds; current disease risk is rule-based and not statistically validated.
5. Configure n8n URL/secret and a scheduler only if external automation is desired. Until then, internal notification delivery remains active and external status is `not_configured`.
6. Test real Gemini and n8n requests only after credentials are provided. They are not covered by mock/unit or local end-to-end checks.
7. Before production launch, review personal-data retention, image storage policy, operational logging/monitoring, backup/restore and accessibility with stakeholders.

The current branches show that the prior feature phases are already ancestors of `main`; do not replay or merge them again. The divergent local `chehan` checkpoint was inspected and retained because it overlaps older implementations; it is not an additional completed feature branch to merge.
