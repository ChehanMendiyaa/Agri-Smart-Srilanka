STALE - snapshot from another project state. Do not use.

# AI and Model Test Report

**Source review updated:** 2026-12-09. Runtime checks are recorded only after they are run against the current working tree.

## Implemented paths

- The Next.js disease-screening route uses Gemini with Groq fallback. It does not call `ml-service/`.
- `ml-service/` contains a separate FastAPI/EfficientNet inference service, model code, tests, evaluation reports, and a checkpoint. It is operated separately and is not wired into the Next.js disease-screening request path.
- Scores returned by either classifier are uncalibrated model scores. Neither disease-screening path applies a numeric score cutoff to decide whether a result is uncertain.
- Disease-specific treatment and prevention guidance is attached only when a knowledge record has `verified=true` plus a source, source URL, retrieval date, and as-of date. Unknown or unmatched predictions do not receive treatment guidance.

## Seeded knowledge verification state

| Record | Verification state | Provenance |
|---|---|---|
| `rice-sheath-blight` | Verified | Sri Lanka Department of Agriculture RRDI; source URL and dates are stored |
| `paddy-blast` | Unverified | Source URL and dates are null; treatment guidance is withheld |
| `tomato-early-blight` | Unverified | Source URL and dates are null; treatment guidance is withheld |
| `chilli-leaf-curl` | Unverified | Source URL and dates are null; treatment guidance is withheld |
| `potato-late-blight` | Unverified | Source URL and dates are null; treatment guidance is withheld |

Unverified seed entries have null provenance and no disease screening score. They remain visible as unverified knowledge data but are excluded from verified retrieval and Q&A.

## Validation limits

- The FastAPI model's included benchmark reports do not establish independent Sri Lankan field accuracy or probability calibration.
- No live Gemini, Groq, or HTTP call to the separate ML service is claimed by this source review.
- Successful language-generation tests are mocked; native-speaker review is still required for Sinhala and Tamil medical/agronomic terminology.
- Keep disease screening labelled preliminary. Before operational use, validate on independently labeled local images, known lookalikes, non-plant images, each supported class, and provider failure cases.

## Current-tree verification

Checks run on the current working tree on 2026-12-09:

| Check | Result |
|---|---|
| `npx tsc --noEmit` | PASS |
| `npm run lint` | PASS |
| `npm test` | PASS — 12 files, 51 tests |
| `npm run check:i18n` | PASS — 3 tests |
| `npm run build` | PASS — Next.js 14.2.35; Tailwind reports one pre-existing ambiguous `ease-[cubic-bezier(...)]` class warning |
| `ml-service/.venv/Scripts/python.exe -m unittest discover -s tests -v` | PASS — 10 tests, including checkpoint CPU inference |
| `data-pipeline/.venv/Scripts/python.exe -m pytest -q` | PASS — 8 tests |

No live Gemini/Groq or database integration was exercised. A separate system-Python attempt to run the data-pipeline suite failed because that interpreter lacked project dependencies; the project virtual-environment run above passed.
