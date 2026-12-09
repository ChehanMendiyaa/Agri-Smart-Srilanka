STALE - snapshot from another project state. Do not use.

# Feature Test Matrix

**Legend:** PASS = executed and passed; FAIL = executed and failed; BLOCKED = not safely executable in this environment; NOT IMPLEMENTED = no feature/service found in the inspected repository; NOT VERIFIED = source exists but runtime behavior was not exercised. Source inspection is not treated as an end-to-end pass.

| Portal | Feature | Test | Result | Evidence | Issue |
|---|---|---|---|---|---|
| Public | Homepage and public overview | Build and route inventory only | NOT VERIFIED | `/`, `/api/public/overview` compile | Browser/link checks blocked |
| Public | Navigation, about/features/market preview/contact/footer | Source/build inventory | NOT VERIFIED | `src/app/page.tsx` | No browser or link audit |
| Public | Login/register navigation | Route/build inspection | NOT VERIFIED | `/login`; auth APIs | No auth test account/database |
| Public | English/Sinhala/Tamil selector | i18n unit tests | PASS (unit only) | `npm run check:i18n`: 3 tests | Whole-site switching/persistence not verified; known untranslated portal strings documented in `docs/INTERNATIONALIZATION.md` |
| Public | Mobile menu and responsive states | No viewport run | BLOCKED | Playwright harness exists | No browser run in safe isolated environment |
| Farmer | Dashboard/profile/stats/activity | Route/build inventory | NOT VERIFIED | `/farmer`, `/api/farmer/dashboard` | Database comparison blocked |
| Farmer | Farm create/read/update/delete and search | Static route inventory | BLOCKED | `/api/farms`, `/api/farms/[id]` | No isolated DB; no mutations run |
| Farmer | Cultivation lifecycle/history | Static route inventory | BLOCKED | `/api/cultivations`, `/api/cultivations/[id]` | No isolated DB; no mutations run |
| Farmer | Harvest lifecycle/history | Static route inventory | BLOCKED | `/api/harvest-listings`, `/api/harvest-listings/[id]` | No isolated DB; no mutations run |
| Farmer | Crop recommendations | Unit/build only | NOT VERIFIED | `/api/crop-recommendation`; crop suitability service | Real DB inputs and source correctness not validated |
| Farmer | Weather/current/forecast/fallback | Static code review only | NOT VERIFIED | `/api/weather`; `weatherService.ts` | Open-Meteo not called; cached DB behavior not exercised |
| Farmer | Disease image analysis and safe fallback | Unit/build only | NOT VERIFIED | Disease detection service/routes | No Gemini call or labeled image corpus |
| Farmer | Confirm disease report | Static route inspection | BLOCKED | `/api/disease-detection/confirm` | Mongo persistence not verified |
| Farmer | Disease chat and translated guidance | Mocked unit test | PASS (fallback behavior only) | Regression test verifies Sinhala no-evidence fallback; Q&A workflow requires DB/Gemini | Tamil/native language quality and live integration not checked |
| Farmer | Disease reports/surveillance | Route inventory | NOT VERIFIED | `/api/disease-reports`, `/api/disease-risk` | DB-backed query not run |
| Farmer | Market prices | Route inventory | NOT VERIFIED | `/farmer/market-prices`, `/api/market-prices` | Data provenance/freshness not validated live |
| Farmer | Buyer discovery | Route inventory | NOT VERIFIED | `/farmer/buyers`, `/api/buyer-requirements` | DB query not run |
| Farmer | Notifications/read state | Route inventory | BLOCKED | `/api/notifications`, `/api/notifications/read` | Persistence/recipient isolation not exercised |
| Buyer | Dashboard and requirements | Route inventory | BLOCKED | `/buyer`, `/buyer/requirements`, `/api/buyer-requirements*` | Role/session/DB workflow not run |
| Buyer | Marketplace discovery/search/filter | Route inventory | NOT VERIFIED | Harvest listings / market APIs | Real data and filters not checked |
| Buyer | Orders and status lifecycle | Route inventory | BLOCKED | `/buyer/orders`, `/api/orders*`, `/api/offers*` | No isolated DB; no order mutations |
| Government | Overview/statistics | Route inventory | BLOCKED | `/government`, `/api/government/overview` | Actual aggregation vs DB not checked |
| Government | Production, climate, disease surveillance | Route inventory | NOT VERIFIED | Government pages and forecast/disease APIs | Data accuracy/role access not exercised |
| Government | Demand forecasts and reports | Python unit tests | PASS (pipeline unit tests only) | 8 Python tests passed | UI/live dataset accuracy not verified |
| Government | Food waste and geographic visualizations | Build inventory | NOT VERIFIED | `/government/food-waste`; Recharts/Leaflet deps | Runtime data/layout not checked |
| Admin | User management | Route inventory | BLOCKED | `/admin/users`, `/api/admin/users` | No test admin/database |
| Admin | Datasets and invitations | Route inventory | BLOCKED | `/admin/datasets`, admin API routes | Writes/read roles not exercised |
| Admin | Pipeline/health | Route inventory | NOT VERIFIED | Admin APIs/pages | DB and service health not queried |
| Platform | Authentication/session/logout | Unit tests and code review | PASS (unit only; historical except focused middleware suite) | `tests/auth.test.ts`; `src/middleware.ts` tests | Real cookie/session/role workflows blocked |
| Platform | Authorization and IDOR | Static route guard inspection | NOT VERIFIED | `src/middleware.ts`; route handlers | No role-matrix API tests against isolated users |
| Platform | API validation/error behavior | Unit tests/build | PARTIAL | Existing unit suite; Zod in route code | Every endpoint invalid/unauthorized case not run |
| Platform | Dataset/database model integrity | Build/code inventory | NOT VERIFIED | Mongoose models/repositories | Indexes, persistence, refs not tested live |
| Platform | Python pipeline tests | `pytest -q`, `pip check` | PASS | 8 passed; no broken requirements | Does not validate external source refresh or app DB integration |
| Platform | Production compilation | `npm run build` | PASS | Exit code 0 | Build alone is not runtime proof |
| Platform | Dependency security | `npm audit --omit=dev` | PASS | 0 vulnerabilities | No Python advisory scan tool was installed/run |
| Platform | Browser console, network, accessibility | Not run | BLOCKED | E2E configured; no safe DB env | Need isolated test setup |
| Platform | Performance/Lighthouse/responsive | Not run | BLOCKED | No browser measurement run | See performance report |

