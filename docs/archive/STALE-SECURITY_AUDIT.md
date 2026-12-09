STALE - snapshot from another project state. Do not use.

# Security Audit

**Scope:** local repository and dependency review. No destructive penetration test or external-service scan was performed. No secrets were printed.

**Historical verification note:** Results below are from the earlier audit session, not the current modified tree. Current API middleware is `src/middleware.ts`; rerun checks before relying on those results.

## Executed checks

- `npm audit --omit=dev`: **0 vulnerabilities** after dependency updates.
- Authentication, session, Next.js middleware, API handler, and disease-upload source paths inspected.
- `npx tsc --noEmit`, `npm run lint`, and unit suite passed.
- No live role-bypass, IDOR, CSRF, XSS, upload abuse, or session tampering tests were run because isolated users/database were unavailable.
- Python dependency advisory scan was not run; `pip check` passed, which checks installed dependency consistency, not known vulnerabilities.

## Findings

| Severity | Finding | Evidence / reproduction | Status |
|---|---|---|---|
| Critical | None confirmed by this scoped review | Static review only; live coverage incomplete | No confirmed finding |
| High | Live authorization and object ownership remain unverified | Need isolated Farmer/Buyer/Government/Admin accounts; attempt cross-role and cross-owner IDs on staging | BLOCKED |
| Medium | Public API routes require per-handler defense in depth | `src/middleware.ts` exempts exact public endpoint paths; protected handlers keep role and ownership guards. Full route/role matrix still needs isolated integration testing. | Exact allowlist and focused tests added; full matrix open |
| Medium | Disease-chat fallback ignores requested locale | Previously returned English strings for `si` and `ta` on absent evidence/provider failure | Fixed; unit-covered |
| Medium | Disease report may retain submitted crop ID instead of matched visual crop | Report write now selects the verified knowledge entry crop ID when one matched | Fixed; mismatch covered by mocked route test |
| Low | Python package vulnerability audit absent | `pip-audit`/equivalent not run; `pip check` is not a vulnerability scanner | Open |

## Positive controls seen in source

- Session lookup checks active status and session version; server API helper returns generic 401/403/503 responses.
- Next.js middleware checks portal roles; protected routes also call role guards in handlers where inspected.
- Disease upload uses an allowlisted image MIME pattern, body limits, and per-user request throttling; report persistence omits raw image data.
- Production environment validation rejects placeholder/short JWT and configured webhook secrets and requires HTTPS for production webhook URLs.
- `npm audit` is clear after the Next.js/Zod upgrades.

These are static observations, not proof of runtime exploit resistance.

## Dependency remediation performed

The earlier audit identified dependency advisories in its then-current dependency tree. Its dependency results are historical. The current project remains on Next.js 14.2.35; no Next.js 16 migration is intended.

## Remaining security validation

Use staging-only test identities to verify role boundaries and IDOR across farms, cultivations, harvest listings, buyer requirements, offers, orders, disease reports, and notifications. Test CSRF behavior for cookie-authenticated mutations, login/register rate limits, webhook/cron secret failures, session expiry/revocation, oversized/corrupt uploads, malformed IDs and schemas, and safe error bodies. Run a Python dependency advisory scanner in CI. No production endpoint was attacked or mutated.

