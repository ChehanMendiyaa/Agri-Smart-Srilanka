STALE - snapshot from another project state. Do not use.

# Agri-Smart Sri Lanka — Complete System Functionality Audit

**Audit date:** 2026-11-26  
**Branch / starting revision:** `main` / `6fb4fe5`  
**Audit type:** Repository, automated test, build, dependency, and static security review. No production data was changed.

**Historical snapshot:** Execution results below describe the original audit revision, not the current modified working tree. The current project is pinned to Next.js 14.2.35 and uses `src/middleware.ts`; rerun checks before relying on prior results.

## Overall system health

The application compiles and its existing automated suites pass after a security-driven dependency upgrade. This does **not** establish that live user workflows, integrations, data persistence, localization, responsive layouts, or production authorization work: no isolated MongoDB test database was configured, and the E2E harness inherits the configured MongoDB connection. Database-backed or external-service workflows were therefore not executed.

**Readiness: NOT READY FOR PRODUCTION.** Critical acceptance evidence is missing for authentication and authorization workflows, persistence, marketplace orders, all three languages across the UI, mobile layouts, and live AI/weather/integration behavior. This is an evidence/readiness decision, not a claim that those systems all fail.

## Implemented stack and scope

- Next.js App Router, React, strict TypeScript, Tailwind, MongoDB/Mongoose, Zod, Vitest, Playwright configuration, and a Python ETL/forecast pipeline.
- Google GenAI integration for disease screening and Q&A; Open-Meteo weather integration; Recharts and Leaflet UI dependencies.
- A separate FastAPI/EfficientNet inference service, tests, evaluation reports, and checkpoint exist under `ml-service/`. It is not wired into the Next.js disease-screening route, which uses Gemini/Groq.
- Inventory: 26 page components (not including framework-generated not-found), 47 API route handlers, and the core modules in `src/lib/server`.
- Start of audit: clean working tree on `main`, revision `6fb4fe5`. Changes made during this audit are uncommitted and remain on `main`; no push, merge, or deploy was done.

## Executed verification

| Check | Result | Evidence |
|---|---|---|
| `npx tsc --noEmit` | PASS | Exit code 0 |
| `npm run lint` | PASS | Exit code 0 |
| `npm test -- --run` | PASS | 12 test files, 43 tests passed |
| `npm run check:i18n` | PASS | 1 test file, 3 tests passed |
| `npm run build` | PASS | Exit code 0; final Next production build completed in 15.6 seconds |
| `npm audit --omit=dev` | PASS | 0 production dependency vulnerabilities reported after upgrades |
| `data-pipeline/.venv/Scripts/python.exe -m pytest -q` | PASS | 8 passed |
| `data-pipeline/.venv/Scripts/python.exe -m pip check` | PASS | No broken requirements |
| Browser / Playwright / DB integration | BLOCKED | E2E inherits the configured Mongo URI; environment did not identify a dedicated test DB. No workflows were run against that database. |
| Gemini and Open-Meteo live calls | BLOCKED / NOT RUN | No controlled integration test setup or test data was used. No external-service requests were sent. |

Vitest emitted a Vite config-loader warning about the existing `vitest.config.ts` module format; it did not fail tests.

## Findings by severity

### Critical

- **No confirmed critical vulnerability found in the static review.** Live authorization and data-isolation checks are blocked, so this is not equivalent to a clean penetration test.

### High

- **Release readiness is unverified:** all authenticated portal workflows and persistence depend on a database that could not safely be treated as an isolated test database. This is a release gate, not a confirmed implementation defect.
- **Live disease accuracy and safety remain unvalidated:** no labeled Sri Lankan field-image corpus, calibration data, or controlled Gemini call was exercised. The separate ML service's included benchmark does not establish field performance. Confidence scores and disease class accuracy cannot be asserted from these code tests.

### Medium

- **Recommendation engine uses defaults when farm attributes are missing:** e.g. soil pH defaults to `6.2`; the audit did not validate these defaults against verified agronomic source records. Recommendations should expose assumptions and provenance before being relied upon. Static evidence: `src/lib/intelligence/cropSuitabilityEngine.ts` (service fallback behavior is also in `src/lib/server/services/cropSuitabilityService.ts`).
- **Three-language coverage is incomplete:** existing `docs/INTERNATIONALIZATION.md` and frontend implementation notes acknowledge untranslated English literals across portal pages and dynamic strings. Dictionary parity tests do not establish full UI translation. This audit did not run every page in Sinhala/Tamil.
- **Weather alert action text has not been verified against Sri Lankan Department of Agriculture / Meteorology guidance.** The code displays advisory text; this audit did not establish source verification for each recommendation.

### Low

- Vitest prints a non-blocking warning that its native config loader does not support the current module style in `vitest.config.ts`.
- Public weather labels and dates include English strings in the service layer; UI-wide English/Sinhala/Tamil coverage was not verified.

## Test inventory and results

See [FEATURE_TEST_MATRIX.md](./FEATURE_TEST_MATRIX.md), [API_TEST_REPORT.md](./API_TEST_REPORT.md), [AI_MODEL_TEST_REPORT.md](./AI_MODEL_TEST_REPORT.md), [SECURITY_AUDIT.md](./SECURITY_AUDIT.md), and [PERFORMANCE_REPORT.md](./PERFORMANCE_REPORT.md). Of the 26 page components and 47 API handlers, the source was inventoried; full live workflow behavior was not demonstrated. Automated suites passed 43 JS/TS tests and 8 Python tests (51 total test cases; 3 i18n tests are included in the JS/TS total). These include unit/mocked behavior and are not 51 end-to-end feature workflows.

## Fixes made during the audit

- The historical audit recorded dependency and code changes for its own revision. The current checkout remains on Next.js 14.2.35 and uses the Next.js 14 middleware convention; no Next.js 16 migration is intended.
- Production npm audit now reports zero known vulnerabilities.
- Fixed disease-model failover to try the configured secondary model on HTTP 429 as well as 503; localized no-evidence/provider-failure Q&A messages; and persisted the verified matched crop ID on disease reports when a knowledge entry matched.
- Kept all work local and uncommitted. No database writes, credentials, outbound webhooks, external AI calls, deployment, commit, or push were performed.

## Remaining work before production

1. Provision a clearly isolated test MongoDB database and test accounts, then run all role, persistence, API, and critical workflow tests against it.
2. Add deterministic end-to-end tests for registration/login, farmer farm/cultivation/harvest, crop recommendations, disease report confirmation/chat, buyer ordering, government views, admin user management, and notifications.
3. Add disease-model evaluation with representative labeled crop images, supported class metadata, crop mismatch cases, probability calibration evidence, timeout/rate-limit tests, and safe fallback verification. Do not add a score cutoff until independent validation supports one.
4. Live-test the 429 model failover, localized disease chat fallback, and report crop linkage in a controlled integration environment.
5. Validate disease and weather advice against cited official Sri Lankan sources; verify record provenance and date fields.
6. Run browser checks at requested viewport widths and all three languages; capture console/network failures and accessibility/responsiveness results.
7. Verify deployment configuration and secrets without printing them; run production-like integration tests only in isolated staging.

